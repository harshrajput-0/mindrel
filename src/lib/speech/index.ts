// Read-aloud (text-to-speech), dictation and voice preferences.
// Runs in the browser only.
//
// `tts` and `preferences` are both small stores that export subscribe / getState /
// getServerState, so those three are renamed here to avoid a clash.
export * from "./text";
export * from "./transcribe-client";

export {
  speak,
  stop,
  stopIfSpeaking,
  setRate,
  setVoiceURI,
  isSpeechSupported,
  subscribe as subscribeSpeech,
  getState as getSpeechState,
  getServerState as getSpeechServerState,
  type SpeechState,
} from "./tts";

export {
  VOICE_INDICATORS,
  setDictationAsAudio,
  setVoiceIndicator,
  subscribe as subscribeVoicePreferences,
  getState as getVoicePreferencesState,
  getServerState as getVoicePreferencesServerState,
  type VoiceIndicatorKind,
  type VoicePreferences,
} from "./preferences";
