import { askModel, type LlmMessage } from "@/lib/llm";

export type Mode = "chat" | "build";

const ROUTER_PROMPT = `You decide how to handle the user's latest message.
Reply with exactly one word: build or chat.

build = the user wants an app, website, web page, component or UI to be created,
or an app that was already built to be changed (for example "make the button blue").
chat = everything else: questions, explanations, advice, greetings, code to read.`;

// Starts like a command: "build a todo app", "can you create a landing page"
const CLEAR_BUILD =
  /^(please\s+)?((can|could|will)\s+you\s+)?(build|create|make|generate|design)\s+(me\s+)?(a|an|the|my)\s+/i;

// Words that might mean the user wants something built or changed
const BUILD_WORDS =
  /\b(build|create|make|generate|design|app|website|site|page|dashboard|landing|component|ui|button|color|colour|layout|style|add|change|update|fix|remove)\b/i;

// Fast check with no AI call. Returns null when we are not sure.
function quickDecide(text: string, hasApp: boolean): Mode | null {
  if (CLEAR_BUILD.test(text.trim())) return "build";

  // No app yet and no build-ish words at all: it's just a chat message
  if (!hasApp && !BUILD_WORDS.test(text)) return "chat";

  return null;
}

// Backup if the AI call fails
function guessWithKeywords(text: string): Mode {
  const wantsBuild =
    /\b(build|create|make|generate|design)\b.*\b(app|website|site|page|dashboard|landing|component|ui)\b/i;
  return wantsBuild.test(text) ? "build" : "chat";
}

export async function decideMode(
  messages: LlmMessage[],
  hasApp: boolean,
): Promise<Mode> {
  const latest = messages[messages.length - 1].content;

  // Most messages are decided here instantly
  const quick = quickDecide(latest, hasApp);
  if (quick) return quick;

  // Only unclear messages need the small AI check
  try {
    const answer = await askModel(
      "gemini-flash-lite",
      messages.slice(-6), // only the last few messages
      `${ROUTER_PROMPT}\nAn app was already built in this conversation: ${hasApp ? "yes" : "no"}.`,
    );
    return answer.toLowerCase().includes("build") ? "build" : "chat";
  } catch (err) {
    console.error("Router failed, using keyword backup:", err);
    return guessWithKeywords(latest);
  }
}