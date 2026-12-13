// Turns speech in an audio file into text, using a Gemini model.
// The models are tried in order (see TRANSCRIBE_FILE_MODELS): if one is busy,
// over its free limit, or does not accept this request, the next one is used.

import { tryInOrder } from "@/lib/model-fallback";
import { TRANSCRIBE_FILE_MODELS, type VoiceModel } from "@/lib/data/voice-models";

const PROMPT =
  "Transcribe the speech in this audio. " +
  "Write exactly what the person says, in the language they speak. Do not translate. " +
  "Reply with only the transcript, no extra words. " +
  "If there is no speech, reply with nothing.";

async function transcribeWith(
  model: VoiceModel,
  base64Audio: string,
  mimeType: string,
  signal?: AbortSignal,
): Promise<string> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is missing.");

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model.model}:generateContent?key=${key}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ inlineData: { mimeType, data: base64Audio } }, { text: PROMPT }],
          },
        ],
        generationConfig: { temperature: 0 }, // no creativity: just write what was said
      }),
      signal,
    },
  );

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(`${model.label}: ${data?.error?.message ?? `error ${res.status}`}`);
  }

  const parts: { text?: string; thought?: boolean }[] = data?.candidates?.[0]?.content?.parts ?? [];
  return parts
    .filter((part) => part.text && !part.thought)
    .map((part) => part.text)
    .join("")
    .trim();
}

export async function transcribeAudio(
  audio: ArrayBuffer,
  mimeType: string,
  signal?: AbortSignal,
): Promise<{ text: string; model: string }> {
  const base64Audio = Buffer.from(audio).toString("base64");

  const { result, used } = await tryInOrder(
    TRANSCRIBE_FILE_MODELS,
    (model) => transcribeWith(model, base64Audio, mimeType, signal),
    // Any failure moves on to the next model, unless the user gave up
    () => !signal?.aborted,
  );

  return { text: result, model: used.label };
}
