import type { Ref } from "react";
import { cn } from "@/lib/utils";
import type { VoiceIndicatorKind } from "@/lib/voice-preferences";

interface VoiceIndicatorProps {
  kind: VoiceIndicatorKind; // orb, rings, blob or dots
  state?: "listening" | "thinking" | "speaking"; // thinking and speaking move differently
  levelRef?: Ref<HTMLDivElement>; // the live dock sets --vi-level on this, so the shape pulses with the sound
}

// The shape that moves during a live conversation (the looks are in globals.css)
export function VoiceIndicator({ kind, state, levelRef }: VoiceIndicatorProps) {
  const mood = state === "thinking" || state === "speaking" ? state : undefined;

  return (
    <div ref={levelRef} className="vi-level">
      {kind === "orb" && <div className={cn("vi-orb", mood)} />}

      {kind === "rings" && (
        <div className={cn("vi-rings", mood)}>
          <div className="ring" />
          <div className="ring" />
          <div className="core" />
        </div>
      )}

      {kind === "blob" && <div className={cn("vi-blob", mood)} />}

      {kind === "dots" && (
        <div className={cn("vi-dots", mood)}>
          <div className="center" />
          <div className="dot" />
          <div className="dot" />
          <div className="dot" />
        </div>
      )}
    </div>
  );
}
