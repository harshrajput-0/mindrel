import { DEFAULT_MODEL_ID, isModelId } from "@/lib/data/models";
import { inngest } from "../client";
import { NonRetriableError } from "inngest";
import { createNextjsDockerSandboxSteps } from "@/lib/sandbox";
import { createState } from "@inngest/agent-kit";
import { AgentState } from "./type";
import { createCodeNetwork } from "./code-agent";

export const codeAgentFunction = inngest.createFunction(
  {
    id: "code-agent",
    triggers: { event: "code-agent/run" },
  },
  async ({ event, step }) => {
    const modelId = event.data.modelId ?? DEFAULT_MODEL_ID;

    // Server side validation
    if (!isModelId(modelId)) {
      throw new NonRetriableError(`Unknown Model: ${modelId}`);
    }

    const { sandboxId } = await step.run("create-sandbox", () =>
      createNextjsDockerSandboxSteps.create(),
    );

    const state = createState<AgentState>({
      sandboxId,
      summary: "",
      files: {},
    });
    const network = createCodeNetwork(modelId);
    const result = await network.run(event.data.prompt, { state });

    const url = await step.run(
      "get-preview-url",
      () => createNextjsDockerSandboxSteps,
    );

    return { modelId, url, summary: result.state.data.summary, files: result.state.data.files };
  },
);
