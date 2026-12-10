import { createAgent, createNetwork } from "@inngest/agent-kit";
import { AgentState } from "./type";
import { PROMPT, REPAIR_PROMPT } from "./prompt";
import { createOrUpdateFiles, readFiles, terminal, webSearch } from "./tools";
import { getModel } from "./models";
import type { ModelId } from "@/lib/data/models";
import { AGENT_MAX_ITERATIONS } from "@/lib/constants";
import { createOrUpdateFilesInMemory, readFilesInMemory } from "./memory-tools";

export type AgentMode = "files" | "sandbox";

export function createCodeNetwork(modelId: ModelId, mode: AgentMode = "files") {
  const codeAgent = createAgent<AgentState>({
    name: "code-agent",
    description:
      mode === "files"
        ? "An expert coding agent that writes the files of a Next.js app"
        : "An expert coding agent fixing a build error in a sandbox",
    system: mode === "files" ? PROMPT : REPAIR_PROMPT,

    // Model for single
    //   model: openai({
    //     model: "openai/gpt-oss-120b",
    //     baseUrl: "https://api.groq.com/openai/v1",
    //     apiKey: process.env.GROQ_API_KEY,
    //   }),

    model: getModel(modelId),

    tools:
      mode === "files"
        ? [createOrUpdateFilesInMemory, readFilesInMemory, webSearch] // no terminal in phase 1
        : [terminal, createOrUpdateFiles, readFiles, webSearch],

    lifecycle: {
      onResponse: async ({ result, network }) => {
        const last = result.output.at(-1);
        const text = last?.type === "text" && typeof last.content === "string" ? last.content : "";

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
    router: ({ network }) => (network.state.data.summary ? undefined : codeAgent),
  });
}
