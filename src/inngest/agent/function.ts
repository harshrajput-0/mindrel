import { DEFAULT_MODEL_ID, isModelId } from "@/lib/data/models";
import { inngest } from "../client";
import { NonRetriableError } from "inngest";
import { createNextjsDockerSandboxSteps } from "@/lib/sandbox";
import { createState } from "@inngest/agent-kit";
import { AgentState } from "./type";
import { createCodeNetwork } from "./code-agent";
import { prisma } from "@/lib/prisma";
import { trackStep } from "./steps";

// What we load from the run before this one
type PreviousRun = { sandboxId: string; files: Record<string, string> };

export const codeAgentFunction = inngest.createFunction(
  {
    id: "code-agent",
    triggers: { event: "code-agent/run" },
    // For Stopping the task
    cancelOn: [{ event: "code-agent/cancel", match: "data.runId" }],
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

      // Continuing an app? Load the sandbox and files from the run before
      const previousRunId: string | undefined = event.data.previousRunId;
      const previous: PreviousRun | null = previousRunId
        ? await step.run("load-previous", async (): Promise<PreviousRun | null> => {
            const r = await prisma.run.findUnique({
              where: { id: previousRunId },
              select: { sandboxId: true, files: true },
            });
            if (!r?.sandboxId) return null;
            return { sandboxId: r.sandboxId, files: (r.files ?? {}) as Record<string, string> };
          })
        : null;
      const previousFiles = previous?.files ?? {};

      // Is the old sandbox still alive? (they time out after a while)
      const canReuse = previous
        ? await step.run("check-sandbox", () =>
            createNextjsDockerSandboxSteps.reuse(previous.sandboxId),
          )
        : false;

      let sandboxId: string;

      if (previous && canReuse) {
        // Same sandbox, same app: just keep building
        sandboxId = previous.sandboxId;
        await step.run("reuse-sandbox", () =>
          trackStep(runId, "Reusing sandbox", async () => {}),
        );
      } else {
        const created = await step.run("create-sandbox", () =>
          trackStep(
            runId,
            "Creating sandbox",
            () => createNextjsDockerSandboxSteps.create(),
            (r) => `sandbox: ${r.sandboxId}`,
          ),
        );
        sandboxId = created.sandboxId;

        await step.run("scaffold-nextjs-app", () =>
          trackStep(runId, "Setting up Next.js", () =>
            createNextjsDockerSandboxSteps.scaffold(sandboxId),
          ),
        );

        // The old sandbox is gone, so put the saved files back
        if (previous) {
          await step.run("restore-files", () =>
            trackStep(runId, "Restoring your app", () =>
              createNextjsDockerSandboxSteps.restoreFiles(sandboxId, previousFiles),
            ),
          );
        }
      }

      // Remember which sandbox this run used, so the next message can reuse it
      if (runId) {
        await step.run("save-sandbox", () =>
          prisma.run.update({ where: { id: runId }, data: { sandboxId } }),
        );
      }

      const state = createState<AgentState>({
        sandboxId,
        summary: "",
        files: { ...previousFiles }, // keep earlier files so the app view lists all of them
        runId,
      });

      // For a follow-up, tell the agent the app already exists
      const prompt = previous
        ? `The app already exists in this project (files: ${Object.keys(previousFiles).join(", ")}). ` +
          `Change it as asked below. Keep everything else working and do not start over. ` +
          `If a package is missing, run npm install.\n\n${event.data.prompt}`
        : event.data.prompt;

      const network = createCodeNetwork(modelId);
      const result = await network.run(prompt, { state });

      // The agent must have written something new, otherwise there is nothing to show
      const files = result.state.data.files;
      const wroteSomething = Object.entries(files).some(([p, c]) => previousFiles[p] !== c);
      if (!wroteSomething) {
        throw new NonRetriableError(
          "The agent finished without writing any files.",
        );
      }

      await step.run("start-server", () =>
        trackStep(runId, "Starting server", () =>
          createNextjsDockerSandboxSteps.startServer(sandboxId),
        ),
      );

      const url = await step.run("get-preview-url", () =>
        trackStep(
          runId,
          "Starting preview",
          () => createNextjsDockerSandboxSteps.getPreviewUrl(sandboxId),
          (link) => link,
        ),
      );

      // Remove the <task_summary> tags so the chat shows clean text
      const summary = result.state.data.summary
        .replace(/<\/?task_summary>/g, "")
        .trim();

      // Save the result so the frontend can pick it up
      if (runId) {
        await step.run("save-result", () =>
          prisma.run.update({
            where: { id: runId },
            data: { status: "done", url, summary, files, finishedAt: new Date() },
          }),
        );
      }

      return { modelId, url, summary, files };
    } catch (e) {
      if (runId) {
        const message = e instanceof Error ? e.message : String(e);

        await step.run("save-error", async () => {
          // Anything still "running" did not finish
          await prisma.runStep.updateMany({
            where: { runId, status: "running" },
            data: { status: "error" },
          });
          await prisma.run.update({
            where: { id: runId },
            data: { status: "error", error: message, finishedAt: new Date() },
          });
        });
      }
    }
  },
);