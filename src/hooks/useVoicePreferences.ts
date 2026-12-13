"use client";

import { useSyncExternalStore } from "react";
import {
  subscribe,
  getState,
  getServerState,
  setDictationAsAudio,
  setVoiceIndicator,
} from "@/lib/voice-preferences";

export function useVoicePreferences() {
  const state = useSyncExternalStore(subscribe, getState, getServerState);

  return {
    dictationAsAudio: state.dictationAsAudio,
    setDictationAsAudio,
    voiceIndicator: state.voiceIndicator,
    setVoiceIndicator,
  };
}
