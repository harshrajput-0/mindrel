// Voice settings that are saved in this browser (like the speech settings in speech.ts).
// React components read them with the useVoicePreferences hook.

export interface VoicePreferences {
  // true: the mic button sends your recording as audio. false: it sends the words as text.
  dictationAsAudio: boolean;
}

const DICTATION_KEY = "mindrel.voice.dictationAsAudio";

// What the server shows; the saved settings replace it in the browser
const serverState: VoicePreferences = { dictationAsAudio: true };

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
