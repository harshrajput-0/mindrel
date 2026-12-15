import { Check, LoaderCircle, Lock, Rocket, Circle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PlanView } from "@/lib/project";

// The last stage of a Next.js or React build: going live. It needs every file, so it starts locked.
export type GoLiveStage = "locked" | "ready" | "running" | "live";

interface PlanCardProps {
  plan: PlanView;
  working: boolean; // the agent is writing files right now
  goLive?: GoLiveStage; // leave out for builds that never go live (Express)
}

const GO_LIVE_TEXT: Record<GoLiveStage, string> = {
  locked: "Unlocks when all files are written.",
  ready: "All files are saved. Ready to install and run.",
  running: "Installing, building and starting the app…",
  live: "The app is running.",
};

// The agent's plan as a checklist. Each file is ticked as soon as it is saved.
// It is read-only: the plan is the agent's own memory, so a stopped build can be continued later.
export function PlanCard({ plan, working, goLive }: PlanCardProps) {
  if (plan.total === 0) return null;

  const percent = Math.round((plan.done / plan.total) * 100);
  const activeIndex = working ? plan.items.findIndex((item) => !item.done) : -1; // the file being written

  return (
    <div className="border-border bg-card w-full max-w-md rounded-xl border p-3">
      <div className="mb-1.5 flex items-center gap-2">
        <p className="min-w-0 flex-1 truncate text-sm font-medium">Plan: {plan.title}</p>
        <span className="text-muted-foreground shrink-0 text-xs">
          {plan.done} of {plan.total} files
        </span>
      </div>
      <div className="bg-muted mb-2 h-1 overflow-hidden rounded-full">
        <div className="h-1 bg-emerald-500 transition-all" style={{ width: `${percent}%` }} />
      </div>

      <ul className="flex flex-col gap-1">
        {plan.items.map((item, index) => (
          <li
            key={item.path}
            className={cn(
              "flex items-start gap-2",
              !item.done && index !== activeIndex && "opacity-60",
            )}
          >
            <span className="mt-0.5 shrink-0">
              {item.done ? (
                <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
              ) : index === activeIndex ? (
                <LoaderCircle className="size-3.5 animate-spin" />
              ) : (
                <Circle className="size-3.5" />
              )}
            </span>
            <span className="min-w-0">
              <span className="block truncate font-mono text-[13px]">{item.path}</span>
              <span className="text-muted-foreground block text-xs">{item.purpose}</span>
            </span>
          </li>
        ))}
      </ul>

      {goLive && (
        <div
          className={cn(
            "border-border mt-2.5 flex items-start gap-2 border-t pt-2.5",
            goLive === "locked" && "opacity-60",
          )}
        >
          <span className="mt-0.5 shrink-0">
            {goLive === "locked" ? (
              <Lock className="size-3.5" />
            ) : goLive === "running" ? (
              <LoaderCircle className="size-3.5 animate-spin" />
            ) : (
              <Rocket className="size-3.5" />
            )}
          </span>
          <span className="min-w-0">
            <span className="block text-[13px] font-medium">Last stage: go live</span>
            <span className="text-muted-foreground block text-xs">{GO_LIVE_TEXT[goLive]}</span>
          </span>
        </div>
      )}
    </div>
  );
}
