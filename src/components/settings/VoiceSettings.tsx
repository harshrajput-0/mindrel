"use client";

import { Switch } from "@/components/ui/switch";
import { useVoicePreferences } from "@/hooks/useVoicePreferences";

// "Voice input" part of the Preferences tab
export function VoiceSettings() {
  const { dictationAsAudio, setDictationAsAudio } = useVoicePreferences();

  return (
    <div>
      <p className="text-sub mb-2 text-[12.5px]">Voice input (mic button)</p>
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-foreground text-sm">Send dictation as audio</p>
          <p className="text-sub text-xs">
            Off sends a text transcript instead of the raw recording. Models that cannot hear audio
            always get a transcript.
          </p>
        </div>
        <Switch
          checked={dictationAsAudio}
          onCheckedChange={setDictationAsAudio}
          aria-label="Send dictation as audio"
        />
      </div>
    </div>
  );
}
