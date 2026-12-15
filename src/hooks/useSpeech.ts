"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import {
  subscribeSpeech as subscribe,
  getSpeechState as getState,
  getSpeechServerState as getServerState,
  isSpeechSupported,
  speak,
  stop,
  setVoiceURI,
  setRate,
} from "@/lib/speech";

const noSubscribe = () => () => {};

// For the speaker button: is reading possible, and which message is being read
export function useSpeech() {
  const state = useSyncExternalStore(subscribe, getState, getServerState);
  // false on the server, the real answer in the browser
  const supported = useSyncExternalStore(noSubscribe, isSpeechSupported, () => false);

  return {
    supported,
    speakingId: state.speakingId,
    speak,
    stop,
  };
}

// For the Settings screen: the voice and speed the user picked, and the voices to choose from
export function useSpeechSettings() {
  const state = useSyncExternalStore(subscribe, getState, getServerState);
  const supported = useSyncExternalStore(noSubscribe, isSpeechSupported, () => false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  // Browsers load their voices a moment after the page opens
  useEffect(() => {
    if (!isSpeechSupported()) return;

    const loadVoices = () => setVoices(window.speechSynthesis.getVoices());
    loadVoices();
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
  }, []);

  return {
    supported,
    voices,
    voiceURI: state.voiceURI,
    rate: state.rate,
    speakingId: state.speakingId,
    setVoiceURI,
    setRate,
    speak,
    stop,
  };
}
