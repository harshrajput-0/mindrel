// Models for voice. The user does NOT pick these: the app uses the first one,
// and if it fails (busy, over the free limit, not found) it tries the next one.
// (Chat and coding models are picked by the user)

import { MODELS } from "./catalog";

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

// Mic button: words appear in the box when speaking (streaming)
export const TRANSCRIBE_LIVE_MODELS: readonly VoiceModel[] = [
  {
    id: "gemini-transcribe-live-1",
    label: "Gemini Transcribe Live",
    model: "gemini-transcribe-live-1",
  },
];

// Mic button, words appearing while you speak. Tried in this order:
//  1. the transcribing model made for it (its words may arrive in either of two ways: both are handled)
//  - As you speak: the live models, using their "words you said" feature (the same one the live conversation uses)
//  - As text: the words are written after you stop (see TRANSCRIBE_FILE_MODELS).
export interface StreamModel extends VoiceModel {
  dedicated: boolean; // true: made only for transcribing. false: a live conversation model that is only listened to.
}

// Combine 2 arrays with dedicated (only for transcription) property
export const TRANSCRIBE_STREAM_MODELS: readonly StreamModel[] = [
  ...TRANSCRIBE_LIVE_MODELS.map((model) => ({ ...model, dedicated: true })),
  ...LIVE_MODELS.map((model) => ({ ...model, dedicated: false })),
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

  const addModelAndFeature = (model: string, usedFor: string) => {
    // Create a set if this model hasn't been added yet.
    if (!found.has(model)) found.set(model, new Set());

    // Add the feature to this model's set.
    found.get(model)!.add(usedFor);
  };

  for (const m of Object.values(MODELS)) {
    if (m.provider === "gemini") addModelAndFeature(m.model, "chat / coding");
  }

  LIVE_MODELS.forEach((m) => addModelAndFeature(m.model, "live conversation"));
  TRANSCRIBE_LIVE_MODELS.forEach((m) => addModelAndFeature(m.model, "live transcribing"));
  TRANSCRIBE_FILE_MODELS.forEach((m) => addModelAndFeature(m.model, "file transcribing"));

  return [...found].map(([model, usedFor]) => ({ model, usedFor: [...usedFor] }));
}
