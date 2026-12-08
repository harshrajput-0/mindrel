import { askModel, type LlmMessage } from "@/lib/llm";

// The user asks to search the internet. Two ways:
// 1) the message STARTS with a search command: "search about...", "can you search for...", "google..."
// 2) it mentions the web anywhere: "search the web", "look it up online", "web search"
const STARTS_WITH_SEARCH =
  /^\s*(hey\s+|hi\s+)?(please\s+|pls\s+)?((can|could|will|would)\s+you\s+(please\s+)?)?(search|google|look\s?up)\b/i;

const MENTIONS_WEB =
  /\b(search|google|look\s?up|browse|find)\b.{0,30}\b(web|internet|online|net)\b|\b(search the web|web search|google (it|this|that)|search online|look (it|this|that) up)\b/i;

export function wantsWebSearch(text: string): boolean {
  return STARTS_WITH_SEARCH.test(text) || MENTIONS_WEB.test(text);
}

// Turns the chat into one short search query ("search the web for it" needs earlier messages)
export async function makeSearchQuery(messages: LlmMessage[]): Promise<string> {
  const latest = messages[messages.length - 1].content;
  try {
    const query = await askModel(
      "gemini-flash-lite",
      messages.slice(-4),
      "Write ONE short web search query for what the user wants to find out. " +
        "Reply with only the query, no quotes, no extra words.",
    );
    return query.trim().slice(0, 200) || latest;
  } catch {
    return latest; // backup: search with the message itself
  }
}

// Finds links the user pasted (max 3, so one message cannot use many credits)
export function findUrls(text: string): string[] {
  const urls = text.match(/https?:\/\/[^\s)>\]]+/g) ?? [];
  return [...new Set(urls)].slice(0, 3);
}
