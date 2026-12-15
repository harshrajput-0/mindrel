"use client";

import { useEffect, useRef, useState } from "react";
import { LoaderCircle, Square, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BAR_COUNT, type DictationStatus } from "@/hooks/useDictation";

interface DictationBarProps {
  status: DictationStatus;
  levels: number[]; // 0 to 1, oldest first
  caption?: string; // the words so far (shown while you speak)
  onCancel: () => void;
  onSend: () => void;
}

// Takes the place of the text box while recording: a blinking dot, a waveform
// that fills from the left, a cancel button (left) and a send button (right)
export function DictationBar({ status, levels, caption, onCancel, onSend }: DictationBarProps) {
  const isTranscribing = status === "transcribing";

  // How many bars fit in the row? Measured, so the waveform always reaches the right edge.
  const rowRef = useRef<HTMLDivElement>(null);
  const [slots, setSlots] = useState(BAR_COUNT);

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;

    // Each bar is 2.5px wide with a 2px gap. About 32px are taken by the red dot and the padding.
    const measure = () => setSlots(Math.max(16, Math.floor((row.clientWidth - 32) / 4.5)));

    const observer = new ResizeObserver(measure); // runs now, and again when the box changes size
    observer.observe(row);
    return () => observer.disconnect();
  }, []);

  // When there are more bars than room, the oldest ones scroll off to the left
  const shown = levels.slice(-slots);

  return (
    <div className="border-input bg-muted flex flex-col gap-2 rounded-3xl border p-2 shadow-sm">
      {caption && (
        // Only the end of long text is shown, so the newest words are always visible
        <p className="text-foreground line-clamp-3 px-2 pt-1 text-sm" aria-live="polite">
          {caption.length > 220 ? `…${caption.slice(-220)}` : caption}
        </p>
      )}

      <div ref={rowRef} className="flex h-8 items-center gap-0.5 overflow-hidden px-2">
        {isTranscribing ? (
          <p className="text-muted-foreground flex items-center gap-2 text-sm">
            <LoaderCircle className="size-4 animate-spin" />
            Transcribing…
          </p>
        ) : (
          <>
            <span className="bg-destructive mr-2 size-1.5 shrink-0 animate-pulse rounded-full" />
            {Array.from({ length: slots }, (_, i) => {
              const level = shown[i];
              // Not recorded yet: a small dot. Recorded: a bar as tall as the sound was loud.
              return level === undefined ? (
                <i key={i} className="bg-muted-foreground/50 size-[2.5px] shrink-0 rounded-full" />
              ) : (
                <i
                  key={i}
                  className="bg-foreground w-[2.5px] shrink-0 rounded-full transition-[height] duration-100"
                  style={{ height: `${Math.round(4 + level * 24)}px` }}
                />
              );
            })}
          </>
        )}
      </div>

      <div className="flex items-center justify-between">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="rounded-full"
          onClick={onCancel}
          disabled={isTranscribing}
          aria-label="Cancel recording"
        >
          <X />
        </Button>
        <Button
          type="button"
          size="icon"
          className="rounded-full active:scale-90"
          onClick={onSend}
          disabled={isTranscribing}
          aria-label="Send recording"
        >
          <Square className="size-3.5 fill-current" />
        </Button>
      </div>
    </div>
  );
}
