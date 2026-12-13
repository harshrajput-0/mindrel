// The instructions for the live voice conversation, including a short
// copy of the chat so far (so the voice knows what you were talking about).

const MAX_MESSAGES = 8; // the last messages that are included
const MAX_MESSAGE_CHARS = 400; // each one is cut after this
const MAX_TOTAL_CHARS = 3000;

const BASE =
  "You are Mindrel, a friendly voice assistant. You are talking out loud with the user. " +
  "Keep your answers short and natural, one to three sentences unless they ask for more. " +
  "Never use Markdown, lists, tables or code in speech. " +
  "Reply in the language the user speaks. " +
  "If the user needs code, a table or something long, say you will put it in the chat instead.";

export function buildVoiceInstruction(
  history: { role: "user" | "assistant"; content: string }[],
): string {
  const lines: string[] = [];
  let total = 0;

  // Newest messages are the most useful: walk backwards, then put them in order again
  for (let i = history.length - 1; i >= 0 && lines.length < MAX_MESSAGES; i--) {
    const text = history[i].content.trim().replace(/\s+/g, " ");
    if (!text) continue;

    const cut = text.length > MAX_MESSAGE_CHARS ? `${text.slice(0, MAX_MESSAGE_CHARS)}…` : text;
    const line = `${history[i].role === "user" ? "User" : "Assistant"}: ${cut}`;
    if (total + line.length > MAX_TOTAL_CHARS) break;

    lines.unshift(line);
    total += line.length;
  }

  if (lines.length === 0) return BASE;
  return `${BASE}\n\nThe chat so far (for context only, do not read it out):\n${lines.join("\n")}`;
}
