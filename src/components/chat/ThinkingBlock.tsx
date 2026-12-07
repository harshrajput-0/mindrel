"use client";

import { useState } from "react";
import { Check, ChevronRight } from "lucide-react";
import { CometLoader } from "@/components/brand";
import { cn } from "@/lib/utils";

interface ThinkingBlockProps {
  thought?: string; // the model's thinking (empty for models that don't send any)
  seconds?: number;
  isThinking: boolean; // true until the answer starts
}

// "Thinking..." while waiting, then "Thought for 6s". Click to read the thoughts.
export function ThinkingBlock({ thought, seconds, isThinking }: ThinkingBlockProps) {
  const [open, setOpen] = useState(true);
  const [prevIsThinking, setPrevIsThinking] = useState(isThinking);
  const hasThought = !!thought;

  // Close it by itself when the answer starts
  if (isThinking !== prevIsThinking) {
    setPrevIsThinking(isThinking);
    if (!isThinking) setOpen(false);
  }

  return (
    <div>
      <button
        type="button"
        disabled={!hasThought}
        onClick={() => setOpen((o) => !o)}
        className="text-muted-foreground enabled:hover:text-foreground inline-flex items-center gap-2 py-0.5 text-[13px]"
      >
        {isThinking ? (
          <CometLoader />
        ) : (
          <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
        )}
        <span>{isThinking ? "Thinking..." : `Thought for ${seconds ?? 1}s`}</span>
        {hasThought && (
          <ChevronRight className={cn("size-3.5 transition-transform", open && "rotate-90")} />
        )}
      </button>

      {hasThought && open && (
        <div className="border-border text-muted-foreground mt-2 ml-1.5 border-l-2 pl-3.5 text-[13px] whitespace-pre-wrap">
          {thought}
        </div>
      )}
    </div>
  );
}
