import { DEFAULT_MODEL_ID, isModelId } from "@/lib/data/models";
import { inngest } from "../client";
import { NonRetriableError } from "inngest";
import { createState } from "@inngest/agent-kit";
import { AgentState } from "./type";
import { createCodeNetwork } from "./code-agent";
import { prisma } from "@/lib/prisma";
import { finishStep, markRunFailed, startStep } from "./steps";
import { getStarterFiles } from "@/lib/starters";
import { isProjectKind } from "@/lib/kind";
import { onlySafeFiles } from "@/lib/files";
import { findSyntaxErrors } from "@/lib/syntax-check";
import {
  describeProgress,
  isPlan,
  planProgress,
  withoutUnwrittenItems,
  type RunPlan,
} from "@/lib/plan";

// PHASE 1: the agent writes the files. No sandbox, no terminal, so it is fast.
//
// React, Express and Next.js builds make a PLAN first. Every file is SAVED on the Run as soon as it is
// written. So if the build stops (an error, the step limit, the stop button), nothing is lost:
// the run becomes "incomplete" and can be CONTINUED later from its saved files and its plan.
// "Go live" (phase 2, see go-live.ts) is the last stage and needs a finished build.
export const codeAgentFunction = inngest.createFunction(
  {
    id: "code-agent",
    triggers: { event: "code-agent/run" },
    // For Stopping the task
    cancelOn: [{ event: "code-agent/cancel", match: "data.runId" }],
    // One more try if the function dies in an unexpected way
    retries: 1,
    // Runs when the function has failed for good (retries used up). The chat must never hang on "running".
    onFailure: async ({ event, error, step }) => {
      const runId: string | undefined = event.data.event.data.runId;
      await step.run("mark-run-failed", () => markRunFailed(runId, error.message));
    },
  },
  async ({ event, step }) => {
    const modelId = event.data.modelId ?? DEFAULT_MODEL_ID;
    // runId is ID of the Run document being tracked by the frontend.
    const runId: string | undefined = event.data.runId;

    try {
      // Server side validation
      if (!isModelId(modelId)) {
        throw new NonRetriableError(`Unknown Model: ${modelId}`);
      }
      if (!isProjectKind(event.data.kind)) {
        throw new NonRetriableError(`Unknown project kind: ${event.data.kind}`);
      }
      const kind = event.data.kind; // "static" | "react" | "next" | "express"
      const usesPlan = kind !== "static"; // websites are small, so no plan

      // Three ways to start:
      //  - continue a stopped build: same run, load its saved files and its plan
      //  - follow-up message: load the files (and plan) of the run before
      //  - new app: nothing to load
      // (The routes already checked that these runs belong to the same owner.)
      const resuming = event.data.resume === true;
      const previousRunId: string | undefined = event.data.previousRunId;

      const loaded = await step.run("load-start", async () => {
        const nothing = { files: {}, plan: null, originalPrompt: "" };
        const sourceId = resuming ? runId : previousRunId;
        if (!sourceId) return nothing;

        const r = await prisma.run.findUnique({
          where: { id: sourceId },
          select: { files: true, plan: true, prompt: true },
        });
        return {
          files: onlySafeFiles((r?.files ?? {}) as Record<string, string>),
          plan: isPlan(r?.plan) ? r.plan : null,
          originalPrompt: r?.prompt ?? "",
        };
      });
      const hasEarlierFiles = Object.keys(loaded.files).length > 0;
      // Steps hand back plain JSON, so check the plan's shape again
      const earlierPlan: RunPlan | null = isPlan(loaded.plan as unknown)
        ? (loaded.plan as RunPlan)
        : null;

      // Start from the starter project. Earlier files go on top (old runs only saved the files the agent wrote).
      const startFiles = { ...getStarterFiles(kind), ...loaded.files };

      const state = createState<AgentState>({
        summary: "",
        files: { ...startFiles },
        runId,
        plan: resuming ? earlierPlan : null, // a continued build keeps its plan
        planRequired: usesPlan,
        planLocked: resuming && earlierPlan !== null,
      });

      // What the agent is told to do
      const packageNote =
        kind === "next" ? `If a package is missing, add it to package.json dependencies. ` : "";
      let prompt: string;
      if (resuming) {
        const progress = earlierPlan ? planProgress(earlierPlan, startFiles) : null;
        prompt =
          `You are continuing a build that stopped before it finished. The original request was:\n${loaded.originalPrompt}\n\n` +
          (progress ? `${describeProgress(progress)}\n\n` : "") +
          `Write the remaining files, following the plan. The finished files are saved: read one only if you need to match it, ` +
          `and do not rewrite finished files unless something must change. ` +
          (progress ? `Do not make a new plan. ` : "") +
          packageNote;
      } else if (hasEarlierFiles) {
        // The run before may have been stopped half way. Then its unfinished files are part of this job too.
        const before = earlierPlan ? planProgress(earlierPlan, loaded.files) : null;
        const unfinished = before !== null && before.done < before.total;
        prompt =
          `The app already exists in this project (files: ${Object.keys(loaded.files).join(", ")}). ` +
          (unfinished
            ? `An earlier build was not finished.\n${describeProgress(before)}\n\n` +
              `Now the user asks the following. Make the requested change first (in the finished files too, if it affects them). ` +
              `Then write the remaining files in the new style, unless the user asks to drop them. ` +
              `Make a plan with createPlan that covers the change and the remaining files. `
            : `Change it as asked below. Keep everything else working and do not start over. `) +
          packageNote +
          `\n\n${event.data.prompt}`;
      } else {
        prompt = event.data.prompt;
      }

      const network = createCodeNetwork(modelId, "files", kind);
      const result = await network.run(prompt, { state });

      // The agent must have written something new, otherwise there is nothing to show
      let files = result.state.data.files;
      const wroteSomething = Object.entries(files).some(([p, c]) => startFiles[p] !== c);
      if (!wroteSomething) {
        throw new NonRetriableError("The agent finished without writing any files.");
      }
      const plan = result.state.data.plan ?? null;

      // Remove the <task_summary> tags so the chat shows clean text
      let summary = result.state.data.summary.replace(/<\/?task_summary>/g, "").trim();

      // No summary means the agent did not say "finished": it ran out of steps (the limit).
      // Everything is already saved, so the build is "incomplete" and can be continued.
      if (!summary) {
        if (runId) {
          await step.run("save-incomplete", () =>
            prisma.run.update({
              where: { id: runId },
              data: {
                status: "incomplete",
                files,
                plan: plan ? JSON.parse(JSON.stringify(plan)) : undefined,
                error:
                  "The build stopped before it was finished (the agent reached its step limit).",
                finishedAt: new Date(),
              },
            }),
          );
        }
        return { modelId, incomplete: true };
      }

      // A backend is never run here, so check that its files parse. If not, the agent gets ONE round to fix them.
      if (kind === "express") {
        const check = async (name: string) => {
          const problems = findSyntaxErrors(files);
          await step.run(name, async () => {
            const stepId = await startStep(runId, "Checking syntax");
            await finishStep(
              stepId,
              problems.length ? "error" : "done",
              problems.join("\n") || undefined,
            );
          });
          return problems;
        };

        let problems = await check("check-syntax");
        if (problems.length > 0) {
          const fixState = createState<AgentState>({ summary: "", files: { ...files }, runId });
          const fixPrompt =
            `These files have syntax errors. Fix ONLY these errors and change nothing else:\n` +
            problems.map((p) => `- ${p}`).join("\n");
          const fix = await createCodeNetwork(modelId, "files", kind).run(fixPrompt, {
            state: fixState,
          });
          files = fix.state.data.files;
          problems = await check("check-syntax-again");
        }

        if (problems.length > 0) {
          summary += `\n\nNote: these files still have syntax errors: ${problems.join("; ")}`;
        }
      }

      // The build is finished. Plan items that were never written are dropped, so the count ends as "n of n".
      const finalPlan = plan ? withoutUnwrittenItems(plan, files) : null;

      // Save the files and finish phase 1. The SERVER reads the owner's "Live sandbox"
      // setting here (never a flag from the browser). If it is on, the run is marked
      // "running" right away, so the chat never shows the "run it live?" question.
      // Going live is the LAST stage: it only starts after a finished build.
      const goLiveNow = runId
        ? await step.run("save-result", async () => {
            const run = await prisma.run.findUnique({
              where: { id: runId },
              select: { ownerId: true },
            });
            const settings = run?.ownerId
              ? await prisma.ownerSettings.findUnique({ where: { ownerId: run.ownerId } })
              : null;
            // Only Next.js apps start going live by themselves. React apps are built as a real project on request.
            const auto = kind === "next" && settings?.liveSandbox === true;

            await prisma.run.update({
              where: { id: runId },
              data: {
                status: "done",
                summary,
                files,
                plan: finalPlan ? JSON.parse(JSON.stringify(finalPlan)) : undefined,
                error: null,
                finishedAt: new Date(),
                mode: "files",
                liveStatus: auto ? "running" : "idle",
                liveUrl: null,
                liveError: null,
              },
            });
            return auto;
          })
        : false;

      if (runId && goLiveNow) {
        await step.sendEvent("start-go-live", {
          name: "code-agent/go-live",
          data: { runId, auto: true },
        });
      }

      return { modelId, summary, files };
    } catch (e) {
      // Problems we expect (wrong model, nothing written) get a clear message right away.
      // Anything unexpected is thrown again so Inngest can retry, and onFailure handles the end.
      // Either way a build with saved files becomes "incomplete" (see markRunFailed).
      if (e instanceof NonRetriableError) {
        await step.run("save-error", () => markRunFailed(runId, e.message));
        return;
      }
      throw e;
    }
  },
);
