// Reads text out loud with the browser's built-in voice (Web Speech API).
// It is free: no API key, no tokens.
//
// This file keeps ONE shared state for the whole app, so only one message is
// read at a time, and the Settings screen and the speaker buttons agree.
// React components read it with the useSpeech hook (src/hooks/useSpeech.ts).

import { cleanForSpeech, splitIntoChunks, isHindi } from "@/lib/speech-text";

export interface SpeechState {
  speakingId: string | null; // which message is being read now
  voiceURI: string | null; // the voice picked in Settings (null = browser default)
  rate: number; // speed: 1 is normal
}

const VOICE_KEY = "mindrel.speech.voice";
const RATE_KEY = "mindrel.speech.rate";

// What the server shows; the saved settings replace it on the browser
const serverState: SpeechState = { speakingId: null, voiceURI: null, rate: 1 };

let state: SpeechState = serverState;
const listeners = new Set<() => void>();

function update(patch: Partial<SpeechState>) {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const getState = () => state;
export const getServerState = () => serverState;

export function isSpeechSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

// ---- saved settings (kept in this browser) ----

function loadSaved() {
  try {
    const voiceURI = localStorage.getItem(VOICE_KEY);
    const rate = Number(localStorage.getItem(RATE_KEY));
    state = {
      ...state,
      voiceURI: voiceURI || null,
      rate: rate >= 0.5 && rate <= 2 ? rate : 1,
    };
  } catch {
    // Storage can be blocked: just use the defaults
  }
}
if (typeof window !== "undefined") loadSaved();

export function setVoiceURI(voiceURI: string | null) {
  try {
    if (voiceURI) localStorage.setItem(VOICE_KEY, voiceURI);
    else localStorage.removeItem(VOICE_KEY);
  } catch {}
  update({ voiceURI });
}

export function setRate(rate: number) {
  try {
    localStorage.setItem(RATE_KEY, String(rate));
  } catch {}
  update({ rate });
}

// ---- speaking ----

// Each call to speak() or stop() gets a new number, so pieces of an old
// reading know they should stop
let currentRun = 0;

// Chrome can delete an utterance before it finishes, so we keep a reference to each one
const activeUtterances = new Set<SpeechSynthesisUtterance>();

function makeUtterance(piece: string): SpeechSynthesisUtterance {
  const utterance = new SpeechSynthesisUtterance(piece);
  utterance.rate = state.rate;

  const hindi = isHindi(piece);
  const voices = window.speechSynthesis.getVoices();
  const picked = state.voiceURI ? voices.find((v) => v.voiceURI === state.voiceURI) : undefined;

  if (picked && (!hindi || picked.lang.toLowerCase().startsWith("hi"))) {
    utterance.voice = picked;
    utterance.lang = picked.lang;
  } else if (hindi) {
    // The picked voice cannot read Hindi: let the browser find one that can
    utterance.lang = "hi-IN";
  }

  return utterance;
}

export function speak(id: string, markdown: string) {
  if (!isSpeechSupported()) return;

  stop(); // stop whatever is being read now

  const pieces = splitIntoChunks(cleanForSpeech(markdown));
  if (pieces.length === 0) return;

  const run = ++currentRun;
  let next = 0;
  update({ speakingId: id });

  const readNextPiece = () => {
    if (run !== currentRun) return; // stopped, or another message started

    if (next >= pieces.length) {
      update({ speakingId: null });
      return;
    }

    const utterance = makeUtterance(pieces[next++]);
    utterance.onend = () => {
      activeUtterances.delete(utterance);
      readNextPiece();
    };
    utterance.onerror = () => {
      activeUtterances.delete(utterance);
      if (run === currentRun) update({ speakingId: null });
    };

    activeUtterances.add(utterance);
    window.speechSynthesis.speak(utterance);
  };

  readNextPiece();
}

export function stop() {
  if (!isSpeechSupported()) return;

  currentRun++; // tells the old reading to stop
  activeUtterances.clear();
  window.speechSynthesis.cancel();
  if (state.speakingId) update({ speakingId: null });
}

// Used when a message disappears (new chat, page change) while it is being read
export function stopIfSpeaking(id: string) {
  if (state.speakingId === id) stop();
}
