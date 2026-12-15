"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { MicRecorder, isMicSupported } from "@/lib/mic-recorder";
import { encodeWav, TARGET_SAMPLE_RATE } from "@/lib/audio";
import { VOICE_MESSAGE_NAME } from "@/lib/attachments";
import { modelAccepts, type ModelId } from "@/lib/data/models";
import { transcribeFile } from "@/lib/transcribe-client";
import { LiveTranscriber } from "@/lib/live-transcriber";
import { connectLive } from "@/lib/live-connect";
import { fetchLiveToken } from "@/lib/live-token";
import { TRANSCRIBE_STREAM_MODELS } from "@/lib/data/voice-models";
import { DICTATION_SILENCE_SECONDS, MAX_RECORDING_SECONDS } from "@/lib/constants";
import { useVoicePreferences } from "@/hooks/useVoicePreferences";

export const BAR_COUNT = 40; // bars shown before the width of the box is known
export const MAX_BARS = 400; // the most bars kept (enough for a very wide screen)
const TICK_MS = 130; // a new bar every 0.13 seconds
const SOUND_LEVEL = 0.012; // louder than this counts as sound (not silence)

export type DictationStatus = "idle" | "recording" | "transcribing";

interface UseDictationOptions {
  chatModelId: ModelId;
  // Sends the message (the same function the send button uses)
  onSend: (text: string, files: File[]) => void;
}

const noSubscribe = () => () => {};

// The mic button: record -> (stop, or 10 seconds of silence) -> send.
// "Send dictation as audio" on: the recording is sent as a voice message.
// Off (or the model cannot hear): the words are written first, and sent as text.
export function useDictation({ chatModelId, onSend }: UseDictationOptions) {
  const { dictationAsAudio } = useVoicePreferences();
  const supported = useSyncExternalStore(noSubscribe, isMicSupported, () => false);

  const [status, setStatus] = useState<DictationStatus>("idle");
  const [levels, setLevels] = useState<number[]>([]); // 0 to 1, one per bar
  const [error, setError] = useState<string | null>(null);
  const [caption, setCaption] = useState(""); // the words so far, shown while you speak

  const transcriberRef = useRef<LiveTranscriber | null>(null); // writes the words while you speak (text mode only)
  const recorderRef = useRef<MicRecorder | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const loudestRef = useRef(0); // loudest moment since the last bar
  const heardSoundRef = useRef(false);
  const startedAtRef = useRef(0);
  const lastSoundAtRef = useRef(0);

  // The timer below lives for the whole recording, so it reads the newest
  // values from here instead of the ones it saw when it started
  const latestRef = useRef({ dictationAsAudio, chatModelId, onSend });
  useEffect(() => {
    latestRef.current = { dictationAsAudio, chatModelId, onSend };
  });

  const stopTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
  };

  const cancel = () => {
    stopTimer();
    recorderRef.current?.cancel();
    recorderRef.current = null;
    transcriberRef.current?.cancel();
    transcriberRef.current = null;
    setStatus("idle");
    setLevels([]);
    setCaption("");
  };

  const finish = async () => {
    const recorder = recorderRef.current;
    if (!recorder) return;

    stopTimer();
    recorderRef.current = null;
    const samples = recorder.stop();
    const heardSound = heardSoundRef.current;

    // Nothing was said (or only a click)
    if (!heardSound || samples.length < TARGET_SAMPLE_RATE * 0.5) {
      transcriberRef.current?.cancel();
      transcriberRef.current = null;
      setStatus("idle");
      setLevels([]);
      setCaption("");
      setError("I did not hear anything. Check your microphone and try again.");
      return;
    }

    const file = new File([encodeWav(samples, TARGET_SAMPLE_RATE)], VOICE_MESSAGE_NAME, {
      type: "audio/wav",
    });
    const { dictationAsAudio, chatModelId, onSend } = latestRef.current;

    try {
      if (dictationAsAudio && modelAccepts(chatModelId, "audio")) {
        onSend("", [file]); // sent as a voice message
      } else {
        setStatus("transcribing");

        // First choice: the words that were written while you spoke
        let text = "";
        const transcriber = transcriberRef.current;
        transcriberRef.current = null;
        if (transcriber) {
          const result = await transcriber.finish();
          if (result.complete) text = result.text;
        }

        // If that did not work (or found no words), write them from the whole recording
        if (!text) text = (await transcribeFile(file)).trim();

        if (!text) throw new Error("I could not make out any words. Try again.");
        onSend(text, []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong with the recording.");
    } finally {
      setStatus("idle");
      setLevels([]);
      setCaption("");
    }
  };

  // Runs every 0.13 seconds while recording
  const tick = () => {
    const now = Date.now();
    const level = loudestRef.current;
    loudestRef.current = 0;

    if (level > SOUND_LEVEL) {
      heardSoundRef.current = true;
      lastSoundAtRef.current = now;
    }

    // Speech is quiet (about 0.1), so the bar is made taller
    setLevels((prev) => [...prev, Math.min(1, level * 6)].slice(-MAX_BARS));

    if (now - startedAtRef.current >= MAX_RECORDING_SECONDS * 1000) {
      void finish(); // too long: stop and send
    } else if (now - lastSoundAtRef.current >= DICTATION_SILENCE_SECONDS * 1000) {
      // Silence: send what was said, or give up if nothing was said at all
      if (heardSoundRef.current) void finish();
      else cancel();
    }
  };

  const start = async () => {
    if (status !== "idle") return;

    setError(null);
    setLevels([]);

    // Words while you speak: only when the message will be sent as text
    // (as audio, the words are not needed)
    const { dictationAsAudio, chatModelId } = latestRef.current;
    const textMode = !(dictationAsAudio && modelAccepts(chatModelId, "audio"));

    const transcriber = textMode
      ? new LiveTranscriber(
          TRANSCRIBE_STREAM_MODELS,
          { getToken: fetchLiveToken, connect: connectLive },
          setCaption,
        )
      : null;

    const recorder = new MicRecorder(
      (level) => {
        loudestRef.current = Math.max(loudestRef.current, level);
      },
      transcriber ? (piece) => transcriber.sendAudio(piece) : undefined,
    );

    try {
      await recorder.start();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start the microphone.");
      return;
    }

    recorderRef.current = recorder;
    transcriberRef.current = transcriber;
    void transcriber?.connect(); // connects while you start talking: the sound is kept until it is ready
    loudestRef.current = 0;
    heardSoundRef.current = false;
    startedAtRef.current = Date.now();
    lastSoundAtRef.current = Date.now();
    setStatus("recording");
    timerRef.current = setInterval(tick, TICK_MS);
  };

  // If the page goes away while recording, turn the microphone off
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      recorderRef.current?.cancel();
      transcriberRef.current?.cancel();
    };
  }, []);

  return {
    supported,
    status,
    levels,
    caption,
    error,
    clearError: () => setError(null),
    start,
    cancel,
    finish,
  };
}
