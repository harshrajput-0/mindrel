"use client";

import { Switch } from "@/components/ui/switch";
import { VoiceIndicator } from "@/components/chat/VoiceIndicator";
import { VOICE_INDICATORS } from "@/lib/speech";
import { cn } from "@/lib/utils";
import { useVoicePreferences } from "@/hooks/useVoicePreferences";

// "Voice input" part of the Preferences tab
export function VoiceSettings() {
  const { dictationAsAudio, setDictationAsAudio, voiceIndicator, setVoiceIndicator } =
    useVoicePreferences();

  return (
    <div className="flex flex-col gap-4">
      <div>
        {/* <p className="text-sub mb-2 text-[12.5px]">Voice indicator (live conversation)</p> */}
        <div className="grid grid-cols-4 gap-2">
          {VOICE_INDICATORS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setVoiceIndicator(item.id)}
              aria-pressed={voiceIndicator === item.id}
              className={cn(
                "flex flex-col items-center gap-1 rounded-lg border p-2 text-xs transition-colors",
                voiceIndicator === item.id
                  ? "border-foreground bg-muted"
                  : "border-input hover:bg-muted/50",
              )}
            >
              <span className="flex h-17 w-full items-center justify-center overflow-hidden">
                <span className="vi-preview inline-block scale-[0.7]">
                  <VoiceIndicator kind={item.id} state="listening" />
                </span>
              </span>
              {item.label}
            </button>
          ))}
        </div>
        <p className="text-sub mt-1.5 text-xs">The colour follows your accent colour.</p>
      </div>

      <div>
        {/* <p className="text-sub mb-2 text-[12.5px]">Voice input (mic button)</p> */}
        <div className="mt-3 flex items-center justify-between gap-4">
          <div>
            <p className="text-foreground text-sm">Send dictation as audio</p>
            <p className="text-sub text-xs">
              Off sends a text transcript instead of the raw recording. Models that cannot hear
              audio always get a transcript.
            </p>
          </div>
          <Switch
            checked={dictationAsAudio}
            onCheckedChange={setDictationAsAudio}
            aria-label="Send dictation as audio"
          />
        </div>
      </div>
    </div>
  );
}
