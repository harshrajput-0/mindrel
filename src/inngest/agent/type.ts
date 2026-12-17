import type { RunPlan } from "@/lib/project";

export interface AgentState {
  sandboxId?: string; // only set when the agent works in a sandbox (repair mode)
  summary: string;
  files: Record<string, string>;
  runId?: string; // the Run row the chat is watching
  plan?: RunPlan | null; // what the agent is building (made first, saved on the Run)
  planRequired?: boolean; // the agent must make the plan before it writes files
  planLocked?: boolean; // the plan came from an earlier attempt: keep following it
}
