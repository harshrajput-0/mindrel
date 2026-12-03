export interface AgentState {
  sandboxId: string;
  summary: string;
  files: Record<string, string>;
}