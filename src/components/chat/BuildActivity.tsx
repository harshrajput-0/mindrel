"use client";

import { useState } from "react";
import { Check, ChevronRight, Pause, X } from "lucide-react";
import { AssembleLoader, DrawLoader } from "@/components/brand";
import { cn } from "@/lib/utils";
import type { BuildStep } from "@/lib/types";

function formatTime(seconds?: number) {
  if (seconds === undefined) return "";
  if (seconds < 60) return `${seconds}s`;
  return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
}

// A step is a retry when an earlier step with the same label already failed.
// attempt = 1 for the first try, 2 for the first retry, and so on.
export function withAttempts(steps: BuildStep[]) {
  const failed: Record<string, number> = {};
  return steps.map((step) => {
    const attempt = (failed[step.label] ?? 0) + 1;
    if (step.status === "error") failed[step.label] = attempt;
    return { step, attempt };
  });
}

// One line: icon + label. Click to see the command output, code, or error.
export function StepRow({ step, attempt }: { step: BuildStep; attempt: number }) {
  const isError = step.status === "error";
  const [open, setOpen] = useState(isError);
  const [prevIsError, setPrevIsError] = useState(isError);

  // A failed step opens by itself so the error is visible
  if (isError !== prevIsError) {
    setPrevIsError(isError);
    if (isError) setOpen(true);
  }

  return (
    <div>
      <button
        type="button"
        disabled={!step.detail}
        onClick={() => setOpen((o) => !o)}
        className="text-muted-foreground enabled:hover:text-foreground flex items-center gap-2 py-1 text-left text-[13px]"
      >
        {step.status === "running" && <DrawLoader />}
        {step.status === "done" && (
          <Check className="size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
        )}
        {isError && <X className="text-destructive size-3.5 shrink-0" />}
        <span>{step.label}</span>
        {attempt > 1 && (
          <span className="rounded-full bg-amber-500/15 px-1.5 py-px text-[11px] font-medium text-amber-700 dark:text-amber-400">
            {step.status === "error" ? `retry ${attempt - 1} failed` : `retry ${attempt - 1}`}
          </span>
        )}
        {step.detail && (
          <ChevronRight
            className={cn("size-3.5 shrink-0 transition-transform", open && "rotate-90")}
          />
        )}
      </button>

      {open && step.detail && (
        <pre
          data-inner-scroll
          className={cn(
            "bg-muted text-muted-foreground mt-0.5 mb-2 ml-5.5 max-h-72 overflow-auto overscroll-contain rounded-lg px-3 py-2.5 font-mono text-xs leading-relaxed whitespace-pre-wrap",
            isError && "text-destructive",
          )}
        >
          {step.detail}
        </pre>
      )}
    </div>
  );
}

interface BuildActivityProps {
  steps: BuildStep[];
  status: "working" | "done" | "error" | "incomplete";
  seconds?: number;
  stopped?: boolean;
}

// "Working..." with the list of steps. Closes when done ("Built in 1m 12s").
// Stays open when the build failed so the error is easy to see.
export function BuildActivity({ steps, status, seconds, stopped }: BuildActivityProps) {
  const [open, setOpen] = useState(true);
  const [prevStatus, setPrevStatus] = useState(status);

  // Close by itself when the build finishes
  if (status !== prevStatus) {
    setPrevStatus(status);
    if (status === "done") setOpen(false);
  }

  const rows = withAttempts(steps);
  const current = rows[rows.length - 1]; // what the agent is doing right now
  const isRetrying = !!current && current.attempt > 1;

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="text-muted-foreground hover:text-foreground inline-flex max-w-full items-center gap-2 py-0.5 text-[13px]"
      >
        {status === "working" && <AssembleLoader />}
        {status === "done" && <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />}
        {status === "error" && <X className="text-destructive size-3.5" />}
        {status === "incomplete" && <Pause className="size-3.5" />}
        <span>
          {/* Header: "Working..." until a step exists, then the current step; "Retrying..." on a retry */}
          {status === "working" &&
            (isRetrying ? "Retrying..." : current ? current.step.label : "Working...")}
          {status === "done" && `Built in ${formatTime(seconds)}`.trim()}
          {status === "error" && (stopped ? "Stopped" : "Build failed")}
          {status === "incomplete" && (stopped ? "Stopped" : "Stopped before it finished")}
        </span>
        <ChevronRight
          className={cn("size-3.5 shrink-0 transition-transform", open && "rotate-90")}
        />
      </button>

      {open && steps.length > 0 && (
        <div className="border-border mt-2 ml-1.5 border-l-2 pl-3.5">
          {rows.map(({ step, attempt }) => (
            <StepRow key={step.id} step={step} attempt={attempt} />
          ))}
        </div>
      )}
    </div>
  );
}
