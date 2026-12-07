import { createAgent, createNetwork } from "@inngest/agent-kit";
import { AgentState } from "./type";
import { PROMPT } from "./prompt";
import { createOrUpdateFiles, readFiles, terminal } from "./tools";
import { getModel } from "./models";
import type { ModelId } from "@/lib/data/models";
import { AGENT_MAX_ITERATIONS } from "@/lib/constants";

export function createCodeNetwork(modelId: ModelId) {
  const codeAgent = createAgent<AgentState>({
    name: "code-agent",
    description: "An expert coding agent working in a sandbox",
    system: PROMPT,

    // Model for single
    //   model: openai({
    //     model: "openai/gpt-oss-120b",
    //     baseUrl: "https://api.groq.com/openai/v1",
    //     apiKey: process.env.GROQ_API_KEY,
    //   }),

    model: getModel(modelId),

    tools: [terminal, createOrUpdateFiles, readFiles],

    lifecycle: {
      onResponse: async ({ result, network }) => {
        const last = result.output.at(-1);
        const text =
          last?.type === "text" && typeof last.content === "string"
            ? last.content
            : "";

        if (text.includes("<task_summary>") && network) {
          network.state.data.summary = text;
        }

        return result;
      },
    },
  });

  return createNetwork<AgentState>({
    name: "coding-agent-network",
    agents: [codeAgent],
    maxIter: AGENT_MAX_ITERATIONS,
    router: ({ network }) =>
      network.state.data.summary ? undefined : codeAgent,
  });
}
