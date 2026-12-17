"use client";

import { Square, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSpeechSettings } from "@/hooks/useSpeech";

const SPEEDS = [0.75, 1, 1.25, 1.5];
const TEST_ID = "voice-test";

// "Read aloud" part of the Preferences tab: pick the voice and the speed
export function ReadAloudSettings() {
  const { supported, voices, voiceURI, rate, speakingId, setVoiceURI, setRate, speak, stop } =
    useSpeechSettings();

  if (!supported) {
    return (
      <div>
        <p className="text-sub mb-2 text-[12.5px]">Read aloud</p>
        <p className="text-muted-foreground text-sm">This browser cannot read text out loud.</p>
      </div>
    );
  }

  const isTesting = speakingId === TEST_ID;
  const sortedVoices = [...voices].sort(
    (a, b) => a.lang.localeCompare(b.lang) || a.name.localeCompare(b.name),
  );

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sub text-[12.5px]">Read aloud (speaker button on replies)</p>

      <select
        aria-label="Voice"
        value={voiceURI ?? ""}
        onChange={(e) => setVoiceURI(e.target.value || null)}
        className="border-input bg-background h-9 w-full rounded-lg border px-2 text-sm"
      >
        <option value="">Automatic (browser default)</option>
        {sortedVoices.map((voice) => (
          <option key={voice.voiceURI} value={voice.voiceURI}>
            {voice.name} ({voice.lang})
          </option>
        ))}
      </select>

      <div className="flex gap-2">
        {SPEEDS.map((speed) => (
          <Button
            key={speed}
            type="button"
            variant={rate === speed ? "secondary" : "outline"}
            className="h-auto flex-1 rounded-lg py-2 text-sm"
            onClick={() => setRate(speed)}
          >
            {speed}x
          </Button>
        ))}
      </div>

      <Button
        type="button"
        variant="outline"
        className="w-fit gap-1.5"
        onClick={() =>
          isTesting
            ? stop()
            : speak(TEST_ID, "This is how I will sound when I read a reply out loud.")
        }
      >
        {isTesting ? <Square className="fill-current" /> : <Volume2 />}
        {isTesting ? "Stop" : "Test voice"}
      </Button>
    </div>
  );
}
