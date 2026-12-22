import { createAgent, createNetwork } from "@inngest/agent-kit";
import { AgentState } from "./type";
import { promptFor, repairPromptFor } from "./prompt";
import type { ProjectKind } from "@/lib/project";
import { createOrUpdateFiles, readFiles, terminal, webSearch } from "./tools";
import { createOrUpdateFilesInMemory, createPlan, readFilesInMemory } from "./memory-tools";
import { getModel } from "./models";
import type { ModelId } from "@/lib/models";
import { AGENT_MAX_ITERATIONS } from "@/lib/constants";

// "files": phase 1, files only (no sandbox, no terminal).
// "sandbox": phase 2 repair, the agent works inside the sandbox with a terminal.
export type AgentMode = "files" | "sandbox";

// `kind` picks the prompt: the build prompt in "files" mode, the repair prompt in "sandbox" mode.
export function createCodeNetwork(
  modelId: ModelId,
  mode: AgentMode = "files",
  kind: ProjectKind = "next",
) {
  const { model, remember } = getModel(modelId);

  const codeAgent = createAgent<AgentState>({
    name: "code-agent",
    description:
      mode === "files"
        ? "An expert coding agent that writes the files of a web project"
        : "An expert coding agent fixing a build error in a sandbox",
    system: mode === "files" ? promptFor(kind) : repairPromptFor(kind),

    // Model for single
    //   model: openai({
    //     model: "openai/gpt-oss-120b",
    //     baseUrl: "https://api.groq.com/openai/v1",
    //     apiKey: process.env.GROQ_API_KEY,
    //   }),

    model,

    tools:
      mode === "files"
        ? [
            // React, Express and Next.js builds make a plan first. Websites are small, so no plan.
            ...(kind === "static" ? [] : [createPlan]),
            createOrUpdateFilesInMemory,
            readFilesInMemory,
            webSearch, // no terminal in phase 1
          ]
        : [terminal, createOrUpdateFiles, readFiles, webSearch],

    lifecycle: {
      onResponse: async ({ result, network }) => {
        // Runs before the next request, also when Inngest replays earlier steps
        if (result.raw) remember?.(result.raw);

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
