import { DEFAULT_MODEL_ID, isModelId } from "@/lib/data/models";
import { inngest } from "../client";
import { NonRetriableError } from "inngest";
import { createState } from "@inngest/agent-kit";
import { AgentState } from "./type";
import { createCodeNetwork } from "./code-agent";
import { prisma } from "@/lib/prisma";
import { finishStep, markRunFailed, startStep } from "./steps";
import { onlySafeFiles } from "@/lib/files";
import { isProjectKind } from "@/lib/kind";
import { getStarterFiles } from "@/lib/starters";
import { findSyntaxErrors } from "@/lib/syntax-check";

// PHASE 1: the agent writes the files. No sandbox, no terminal, so it is fast.
// The files live in memory while the agent works and are saved on the Run at the end.
// "Go live" (phase 2, see go-live.ts) is a separate step.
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
      const kind = event.data.kind;

      // Continuing an app? Load the files from the run before.
      // (The chat route already checked that this run belongs to the same owner.)
      const previousRunId: string | undefined = event.data.previousRunId;
      const previousFiles: Record<string, string> = previousRunId
        ? await step.run("load-previous", async () => {
            const r = await prisma.run.findUnique({
              where: { id: previousRunId },
              select: { files: true },
            });
            return onlySafeFiles((r?.files ?? {}) as Record<string, string>);
          })
        : {};
      const hasPrevious = Object.keys(previousFiles).length > 0;

      // Start from the starter project. Earlier files go on top (old runs only saved the files the agent wrote).
      const startFiles = { ...getStarterFiles(kind), ...previousFiles };

      const state = createState<AgentState>({
        summary: "",
        files: { ...startFiles },
        runId,
      });

      // For a follow-up, tell the agent the app already exists
      const prompt = hasPrevious
        ? `The app already exists in this project (files: ${Object.keys(previousFiles).join(", ")}). ` +
          `Change it as asked below. Keep everything else working and do not start over. ` +
          (kind === "next"
            ? `If a package is missing, add it to package.json dependencies. `
            : "") +
          `\n\n${event.data.prompt}`
        : event.data.prompt;

      const network = createCodeNetwork(modelId, "files", kind);
      const result = await network.run(prompt, { state });

      // The agent must have written something new, otherwise there is nothing to show
      let files = result.state.data.files;
      const wroteSomething = Object.entries(files).some(([p, c]) => startFiles[p] !== c);
      if (!wroteSomething) {
        throw new NonRetriableError("The agent finished without writing any files.");
      }

      // Remove the <task_summary> tags so the chat shows clean text
      let summary = result.state.data.summary.replace(/<\/?task_summary>/g, "").trim();

      // A backend is never run here, so check that its files parse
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

      // Save the files and finish phase 1. The SERVER reads the owner's "Live sandbox"
      // setting here (never a flag from the browser). If it is on, the run is marked
      // "running" right away, so the chat never shows the "run it live?" question.
      const goLiveNow = runId
        ? await step.run("save-result", async () => {
            const run = await prisma.run.findUnique({
              where: { id: runId },
              select: { ownerId: true },
            });
            const settings = run?.ownerId
              ? await prisma.ownerSettings.findUnique({ where: { ownerId: run.ownerId } })
              : null;

            // Only Next.js apps need a sandbox. Websites and React apps preview in the browser.
            const auto = kind === "next" && settings?.liveSandbox === true;

            await prisma.run.update({
              where: { id: runId },
              data: {
                status: "done",
                summary,
                files,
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
      if (e instanceof NonRetriableError) {
        await step.run("save-error", () => markRunFailed(runId, e.message));
        return;
      }
      throw e;
    }
  },
);
