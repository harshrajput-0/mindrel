"use client";

import { useSyncExternalStore } from "react";
import {
  subscribeVoicePreferences as subscribe,
  getVoicePreferencesState as getState,
  getVoicePreferencesServerState as getServerState,
  setDictationAsAudio,
  setVoiceIndicator,
} from "@/lib/speech";

export function useVoicePreferences() {
  const state = useSyncExternalStore(subscribe, getState, getServerState);

  return {
    dictationAsAudio: state.dictationAsAudio,
    setDictationAsAudio,
    voiceIndicator: state.voiceIndicator,
    setVoiceIndicator,
  };
}
