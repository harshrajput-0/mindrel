import { DEFAULT_MODEL_ID, isModelId } from "@/lib/data/models";
import { inngest } from "../client";
import { NonRetriableError } from "inngest";
import { createNextjsDockerSandboxSteps } from "@/lib/sandbox";
import { createState } from "@inngest/agent-kit";
import { AgentState } from "./type";
import { createCodeNetwork } from "./code-agent";
import { prisma } from "@/lib/prisma";
import { trackStep } from "./steps";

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

      const { sandboxId } = await step.run("create-sandbox", () =>
        trackStep(
          runId,
          "Creating sandbox",
          () => createNextjsDockerSandboxSteps.create(),
          (r) => `sandbox: ${r.sandboxId}`,
        ),
      );

      await step.run("scaffold-nextjs-app", () =>
        trackStep(runId, "Setting up Next.js", () =>
          createNextjsDockerSandboxSteps.scaffold(sandboxId),
        ),
      );

      const state = createState<AgentState>({
        sandboxId,
        summary: "",
        files: {},
        runId,
      });

      const network = createCodeNetwork(modelId);
      const result = await network.run(event.data.prompt, { state });

      // The agent must have written something, otherwise there is nothing to show
      if (Object.keys(result.state.data.files).length === 0) {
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
      const files = result.state.data.files;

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
