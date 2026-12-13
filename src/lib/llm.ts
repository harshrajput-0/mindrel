import { MODELS, type ModelId } from "@/lib/data/models";
import { isVoiceMessage, type FileKind } from "@/lib/attachments";

// A file attached to a message
export interface LlmAttachment {
  name: string;
  mimeType: string;
  kind: FileKind;
  fileUri?: string; // images, PDF, audio, video, Office: stored at Google (see gemini-files.ts)
  text?: string; // text and code files: the content
}

export interface LlmMessage {
  role: "user" | "assistant";
  content: string;
  attachments?: LlmAttachment[];
}

// One piece of a streamed reply: either the model's thinking or its answer
export interface StreamPart {
  type: "thought" | "text";
  text: string;
}

export const CHAT_SYSTEM =
  "You are Mindrel, a helpful assistant. Keep answers clear and simple. " +
  "Reply in Markdown. Put code in fenced code blocks and always include the language name. " +
  "Use Markdown tables when the user asks for a comparison or a table.";

// ---------- Files ----------

// Text and code files are pasted into the message, so every model can read them.
// Other files (images, PDF, audio...) are sent as files: only Gemini can do that.
function prepareMessages(modelId: ModelId, messages: LlmMessage[]): LlmMessage[] {
  const isGemini = MODELS[modelId].provider === "gemini";

  return messages.map((m) => {
    const files = (m.attachments ?? []).filter((a) => a.fileUri);
    const texts = (m.attachments ?? []).filter((a) => a.text !== undefined);

    if (files.length > 0 && !isGemini) {
      throw new Error(`${MODELS[modelId].label} cannot read files. Choose a Gemini model.`);
    }

    let content = m.content;
    for (const t of texts) content += `\n\n--- File: ${t.name} ---\n${t.text}`;

    // Google does not accept an empty message
    if (!content.trim() && files.length > 0) {
      content = files.some((f) => isVoiceMessage(f.name))
        ? "This is a voice message from the user. Listen to it and reply to what they say, like in a normal conversation. Do not describe the recording."
        : "Look at the attached file and tell me what is in it.";
    }

    return { role: m.role, content, attachments: files };
  });
}

// ---------- Building the request for each provider ----------

function geminiRequest(
  modelId: ModelId,
  messages: LlmMessage[],
  system: string | undefined,
  stream: boolean,
) {
  const cfg = MODELS[modelId];
  const method = stream ? "streamGenerateContent?alt=sse&" : "generateContent?";
  return {
    url: `https://generativelanguage.googleapis.com/v1beta/models/${cfg.model}:${method}key=${process.env.GEMINI_API_KEY}`,
    headers: { "Content-Type": "application/json" },
    body: {
      systemInstruction: system ? { parts: [{ text: system }] } : undefined,
      contents: messages.map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        // Files go first, then the text (Google's advice)
        parts: [
          ...(m.attachments ?? []).map((a) => ({
            fileData: { mimeType: a.mimeType, fileUri: a.fileUri },
          })),
          { text: m.content },
        ],
      })),
      // Ask Gemini to send a short summary of its thinking (only when streaming to the chat,
      // so quick helper calls like the search-query writer don't get thoughts mixed in)
      generationConfig: stream ? { thinkingConfig: { includeThoughts: true } } : undefined,
    },
  };
}

// Groq and OpenRouter both use the OpenAI format
function openAiRequest(
  modelId: ModelId,
  messages: LlmMessage[],
  system: string | undefined,
  stream: boolean,
) {
  const cfg = MODELS[modelId];
  const isGroq = cfg.provider === "groq";
  return {
    url: `${isGroq ? "https://api.groq.com/openai/v1" : "https://openrouter.ai/api/v1"}/chat/completions`,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${isGroq ? process.env.GROQ_API_KEY : process.env.OPENROUTER_API_KEY}`,
    },
    body: {
      model: cfg.model,
      stream,
      messages: [
        ...(system ? [{ role: "system", content: system }] : []),
        ...messages.map((m) => ({ role: m.role, content: m.content })),
      ],
    },
  };
}

async function errorMessage(res: Response, provider: string) {
  try {
    const data = await res.json();
    return data?.error?.message ?? `${provider} error ${res.status}`;
  } catch {
    return `${provider} error ${res.status}`;
  }
}

// ---------- Normal (wait for the full answer) ----------

export async function askModel(
  modelId: ModelId,
  messages: LlmMessage[],
  system?: string,
): Promise<string> {
  messages = prepareMessages(modelId, messages);
  const isGemini = MODELS[modelId].provider === "gemini";
  const req = isGemini
    ? geminiRequest(modelId, messages, system, false)
    : openAiRequest(modelId, messages, system, false);

  const res = await fetch(req.url, {
    method: "POST",
    headers: req.headers,
    body: JSON.stringify(req.body),
  });
  if (!res.ok) throw new Error(await errorMessage(res, MODELS[modelId].provider));

  const data = await res.json();
  return isGemini
    ? (data.candidates?.[0]?.content?.parts?.[0]?.text ?? "")
    : (data.choices?.[0]?.message?.content ?? "");
}

// ---------- Streaming (get the answer piece by piece) ----------

// Reads a Server-Sent Events response and gives back each "data:" line
async function* readSseData(res: Response): AsyncGenerator<string> {
  const reader = res.body!.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? ""; // the last line may be unfinished

    for (const line of lines) {
      if (line.startsWith("data:")) {
        const data = line.slice(5).trim();
        if (data) yield data;
      }
    }
  }
}

// Some models put their thinking inside <think>...</think> in the reply.
// This separates it from the answer, even when a tag is cut between two chunks.
function splitThink(state: { inThink: boolean; held: string }, chunk: string): StreamPart[] {
  const parts: StreamPart[] = [];
  let text = state.held + chunk;
  state.held = "";

  while (text) {
    const tag = state.inThink ? "</think>" : "<think>";
    const at = text.indexOf(tag);

    if (at >= 0) {
      if (at > 0) parts.push({ type: state.inThink ? "thought" : "text", text: text.slice(0, at) });
      state.inThink = !state.inThink;
      text = text.slice(at + tag.length);
      continue;
    }

    // The end of the text might be the start of a tag (like "<thi"). Wait for more.
    let keep = 0;
    for (let n = Math.min(tag.length - 1, text.length); n > 0; n--) {
      if (tag.startsWith(text.slice(-n))) {
        keep = n;
        break;
      }
    }
    const emit = text.slice(0, text.length - keep);
    if (emit) parts.push({ type: state.inThink ? "thought" : "text", text: emit });
    state.held = text.slice(text.length - keep);
    break;
  }
  return parts;
}

export async function* streamModel(
  modelId: ModelId,
  messages: LlmMessage[],
  system?: string,
  signal?: AbortSignal,
): AsyncGenerator<StreamPart> {
  messages = prepareMessages(modelId, messages);
  const provider = MODELS[modelId].provider;
  const isGemini = provider === "gemini";
  const req = isGemini
    ? geminiRequest(modelId, messages, system, true)
    : openAiRequest(modelId, messages, system, true);

  const res = await fetch(req.url, {
    method: "POST",
    headers: req.headers,
    body: JSON.stringify(req.body),
    signal,
  });
  if (!res.ok || !res.body) throw new Error(await errorMessage(res, provider));

  if (isGemini) {
    for await (const data of readSseData(res)) {
      const parts = JSON.parse(data).candidates?.[0]?.content?.parts ?? [];
      for (const part of parts) {
        if (part.text) yield { type: part.thought ? "thought" : "text", text: part.text };
      }
    }
    return;
  }

  const think = { inThink: false, held: "" };
  for await (const data of readSseData(res)) {
    if (data === "[DONE]") break;

    const delta = JSON.parse(data).choices?.[0]?.delta;
    // Reasoning models send their thinking in a separate field
    const reasoning = delta?.reasoning ?? delta?.reasoning_content;
    if (reasoning) yield { type: "thought", text: reasoning };

    if (delta?.content) {
      for (const part of splitThink(think, delta.content)) yield part;
    }
  }

  // Send whatever is still held back
  if (think.held) yield { type: think.inThink ? "thought" : "text", text: think.held };
}
