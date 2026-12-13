"use client";

import { useEffect, useRef } from "react";
import { Mic, MicOff, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { VoiceIndicator } from "./VoiceIndicator";
import type { LivePhase, LiveStatus } from "@/lib/live-session";
import type { VoiceIndicatorKind } from "@/lib/voice-preferences";

interface LivePanelProps {
  kind: VoiceIndicatorKind;
  status: LiveStatus;
  phase: LivePhase;
  muted: boolean;
  getLevel: () => number; // how loud it is right now, 0 to 1
  onToggleMute: () => void;
  onEnd: () => void;
}

function statusText(status: LiveStatus, phase: LivePhase, muted: boolean): string {
  if (status === "connecting") return "Connecting…";
  if (status === "reconnecting") return "Reconnecting…";
  if (phase === "speaking") return "Speaking…";
  if (muted) return "Muted";
  return phase === "thinking" ? "Thinking…" : "Listening…";
}

// Shown instead of the text box during a live conversation:
// the moving shape with its status above, and a bar with mute and end buttons
export function LivePanel({
  kind,
  status,
  phase,
  muted,
  getLevel,
  onToggleMute,
  onEnd,
}: LivePanelProps) {
  const levelRef = useRef<HTMLDivElement>(null);

  // 60 times a second the shape is told how loud it is. It is set directly on the
  // element (not through React state), so React does not redraw every time.
  useEffect(() => {
    let frame = 0;
    let smooth = 0;

    const loop = () => {
      smooth = Math.max(getLevel(), smooth * 0.85); // goes up at once, falls slowly
      levelRef.current?.style.setProperty("--vi-level", smooth.toFixed(2));
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    return () => cancelAnimationFrame(frame);
  }, [getLevel]);

  const connecting = status === "connecting" || status === "reconnecting";

  return (
    <div>
      <div className="mb-3 flex flex-col items-center gap-1.5">
        <div className="flex h-[68px] items-center justify-center">
          <VoiceIndicator
            kind={kind}
            state={connecting ? "thinking" : muted && phase !== "speaking" ? undefined : phase}
            levelRef={levelRef}
          />
        </div>
        <p className="text-muted-foreground text-xs font-medium" aria-live="polite">
          {statusText(status, phase, muted)}
        </p>
      </div>

      <div className="border-input bg-muted flex items-center gap-1 rounded-full border p-1.5 shadow-sm">
        <p className="text-muted-foreground flex-1 px-3 text-sm">Live conversation</p>

        <Button
          type="button"
          variant={muted ? "secondary" : "ghost"}
          size="icon"
          className="rounded-full"
          onClick={onToggleMute}
          aria-label={muted ? "Unmute microphone" : "Mute microphone"}
          aria-pressed={muted}
          disabled={connecting}
        >
          {muted ? <MicOff /> : <Mic />}
        </Button>

        <Button
          type="button"
          variant="destructive"
          size="icon"
          className="rounded-full"
          onClick={onEnd}
          aria-label="End conversation"
        >
          <X />
        </Button>
      </div>
    </div>
  );
}
