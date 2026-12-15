// The "/research" command. Safe for the browser and the server (no server-only imports).
//   "/research RAG evaluation methods"      -> { isResearch: true, query: "RAG evaluation methods" }
//   "/research similar https://x.com/post"  -> { isResearch: true, query: "...", similarTo: "https://x.com/post" }
const RESEARCH_COMMAND = /^\s*\/research\b\s*/i;
const SIMILAR = /^similar\s+(https?:\/\/\S+)\s*$/i;

export interface ResearchCommand {
  isResearch: boolean;
  query: string;
  similarTo?: string; // "Find similar" on one result
}

export function parseResearchCommand(text: string): ResearchCommand {
  const match = text.match(RESEARCH_COMMAND);
  if (!match) return { isResearch: false, query: text };
  const query = text.slice(match[0].length).trim();
  const similar = query.match(SIMILAR);
  return similar ? { isResearch: true, query, similarTo: similar[1] } : { isResearch: true, query };
}
