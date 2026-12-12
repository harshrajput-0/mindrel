// Models for voice. The user does NOT pick these: the app uses the first one,
// and if it fails (busy, over the free limit, not found) it tries the next one.
// (Chat and coding models are picked by the user: see models.ts.)

import { MODELS } from "@/lib/data/models";

export interface VoiceModel {
  id: string; // our name for it
  label: string;
  model: string; // the name Google uses
}

// Live conversation: you talk, the AI talks back (audio + text)
export const LIVE_MODELS: readonly VoiceModel[] = [
  { id: "gemini-4-live", label: "Gemini 4 Live", model: "gemini-4-live" },
  {
    id: "gemini-3.1-flash-live-preview",
    label: "Gemini 3.1 Flash Live (Preview)",
    model: "gemini-3.1-flash-live-preview",
  },
  {
    id: "gemini-2.5-flash-native-audio",
    label: "Gemini 2.5 Flash Native Audio",
    model: "gemini-2.5-flash-native-audio-preview-12-2025",
  },
];

// Mic button: words appear in the box while you speak (streaming)
export const TRANSCRIBE_LIVE_MODELS: readonly VoiceModel[] = [
  {
    id: "gemini-transcribe-live-1",
    label: "Gemini Transcribe Live",
    model: "gemini-transcribe-live-1",
  },
];

// Audio files (and the backup when streaming is not working):
// the whole recording is sent at once
export const TRANSCRIBE_FILE_MODELS: readonly VoiceModel[] = [
  { id: "gemini-transcribe-1", label: "Gemini Transcribe", model: "gemini-transcribe-1" },
  // Backups: a normal model that is asked to write down what it hears
  {
    id: "gemini-3-flash-preview",
    label: "Gemini 3 Flash (Preview)",
    model: "gemini-3-flash-preview",
  },
  { id: "gemini-4-hydrogen", label: "Gemini 4 Hydrogen", model: "gemini-4-hydrogen" },
];

// Every Gemini model name the app may call, with where it is used.
// The "Check model IDs" button on /test/model uses this.
export function listGeminiModelsToCheck(): { model: string; usedFor: string[] }[] {
  const found = new Map<string, Set<string>>();

  const add = (model: string, usedFor: string) => {
    if (!found.has(model)) found.set(model, new Set());
    found.get(model)!.add(usedFor);
  };

  for (const m of Object.values(MODELS)) {
    if (m.provider === "gemini") add(m.model, "chat / coding");
  }
  LIVE_MODELS.forEach((m) => add(m.model, "live conversation"));
  TRANSCRIBE_LIVE_MODELS.forEach((m) => add(m.model, "live transcribing"));
  TRANSCRIBE_FILE_MODELS.forEach((m) => add(m.model, "file transcribing"));

  return [...found].map(([model, usedFor]) => ({ model, usedFor: [...usedFor] }));
}
