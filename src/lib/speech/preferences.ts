// Voice settings that are saved in this browser (like the speech settings in speech.ts).
// React components read them with the useVoicePreferences hook.

// The four shapes that move while you talk with the AI
export const VOICE_INDICATORS = [
  { id: "orb", label: "Orb" },
  { id: "rings", label: "Rings" },
  { id: "blob", label: "Blob" },
  { id: "dots", label: "Dots" },
] as const;

export type VoiceIndicatorKind = (typeof VOICE_INDICATORS)[number]["id"];

export interface VoicePreferences {
  // true: the mic button sends your recording as audio. false: it sends the words as text.
  dictationAsAudio: boolean;
  voiceIndicator: VoiceIndicatorKind; // the shape shown during a live conversation
}

const DICTATION_KEY = "mindrel.voice.dictationAsAudio";
const INDICATOR_KEY = "mindrel.voice.indicator";

// What the server shows; the saved settings replace it in the browser
const serverState: VoicePreferences = { dictationAsAudio: true, voiceIndicator: "orb" };

let state: VoicePreferences = serverState;
const listeners = new Set<() => void>();

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const getState = () => state;
export const getServerState = () => serverState;

function loadSaved() {
  try {
    const saved = localStorage.getItem(DICTATION_KEY);
    if (saved !== null) state = { ...state, dictationAsAudio: saved === "true" };

    const indicator = localStorage.getItem(INDICATOR_KEY);
    if (VOICE_INDICATORS.some((item) => item.id === indicator)) {
      state = { ...state, voiceIndicator: indicator as VoiceIndicatorKind };
    }
  } catch {
    // Storage can be blocked: just use the defaults
  }
}
if (typeof window !== "undefined") loadSaved();

export function setDictationAsAudio(dictationAsAudio: boolean) {
  try {
    localStorage.setItem(DICTATION_KEY, String(dictationAsAudio));
  } catch {}
  state = { ...state, dictationAsAudio };
  listeners.forEach((listener) => listener());
}

export function setVoiceIndicator(voiceIndicator: VoiceIndicatorKind) {
  try {
    localStorage.setItem(INDICATOR_KEY, voiceIndicator);
  } catch {}
  state = { ...state, voiceIndicator };
  listeners.forEach((listener) => listener());
}
