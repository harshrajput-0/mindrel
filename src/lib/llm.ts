import { MODELS, type ModelId } from "@/lib/data/models";

export interface LlmMessage {
  role: "user" | "assistant";
  content: string;
}

// Sends a conversation to one model and returns its text reply.
// Used for normal chat and for the small "chat or build?" check.
export async function askModel(
  modelId: ModelId,
  messages: LlmMessage[],
  system?: string,
): Promise<string> {
  const cfg = MODELS[modelId];

  // Gemini has its own request format
  if (cfg.provider === "gemini") {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${cfg.model}:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: system ? { parts: [{ text: system }] } : undefined,
          contents: messages.map((m) => ({
            role: m.role === "assistant" ? "model" : "user",
            parts: [{ text: m.content }],
          })),
        }),
      },
    );
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error?.message ?? `Gemini error ${res.status}`);
    return data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
  }

  // Groq and OpenRouter both use the OpenAI format
  const isGroq = cfg.provider === "groq";
  const res = await fetch(
    `${isGroq ? "https://api.groq.com/openai/v1" : "https://openrouter.ai/api/v1"}/chat/completions`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${isGroq ? process.env.GROQ_API_KEY : process.env.OPENROUTER_API_KEY}`,
      },
      body: JSON.stringify({
        model: cfg.model,
        messages: system ? [{ role: "system", content: system }, ...messages] : messages,
      }),
    },
  );
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error?.message ?? `${cfg.provider} error ${res.status}`);
  return data.choices?.[0]?.message?.content ?? "";
}
