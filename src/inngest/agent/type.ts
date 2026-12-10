export interface AgentState {
  sandboxId?: string;
  summary: string;
  files: Record<string, string>;
  runId?: string; // the Run row the chat is watching
}
