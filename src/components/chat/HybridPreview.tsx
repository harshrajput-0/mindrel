"use client";

import { useState } from "react";
import { LoaderCircle, RefreshCw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ChatArtifact } from "@/lib/types";
import { InstantPreview } from "./InstantPreview";
import { isSafePreviewUrl, LiveFrame, LiveSteps } from "./LivePreview";

interface HybridPreviewProps {
  artifact: ChatArtifact;
  onRunLive: () => void;
}

// The Preview tab for React apps and Next.js apps. They have TWO ways to be shown:
//   - the in-browser preview (always works, no server), and
//   - the real app running in a sandbox (after "Build as real project" / "Run in sandbox").
// The real app is shown when there is one. Otherwise, and whenever it fails, the in-browser preview stays.
export function HybridPreview({ artifact, onRunLive }: HybridPreviewProps) {
  const [view, setView] = useState<"live" | "quick">("live");
  const [showDetails, setShowDetails] = useState(false);

  const isReact = artifact.kind === "react";
  const words = isReact
    ? {
        hint: "Only react, react-dom and lucide-react work in this preview.",
        button: "Build as real project",
        running: "Building the real project…",
        failed: "Could not build the real project",
        live: "Real build",
      }
    : {
        hint: "Quick preview: pages and client features only. Server features need the sandbox.",
        button: "Run in sandbox",
        running: "Going live…",
        failed: "Could not run the app live",
        live: "Live",
      };

  // Going live needs every file, so an incomplete build cannot start it yet
  const { liveStatus, liveUrl, liveError, liveSteps } = artifact;
  const canManage = artifact.canManage && !artifact.incomplete;
  const liveAddress = liveStatus === "done" && isSafePreviewUrl(liveUrl) ? liveUrl : null;
  const showLive = liveAddress !== null && view === "live";

  return (
    <>
      {/* Status bar */}
      <div className="border-border flex shrink-0 flex-wrap items-center gap-2 border-b px-3 py-2 text-xs">
        {liveStatus === "running" && (
          <>
            <LoaderCircle className="size-3.5 animate-spin" />
            <span className="flex-1">{words.running}</span>
            <Button size="xs" variant="ghost" onClick={() => setShowDetails((v) => !v)}>
              {showDetails ? "Hide progress" : "Show progress"}
            </Button>
          </>
        )}

        {liveStatus === "error" && (
          <>
            <TriangleAlert className="text-destructive size-3.5" />
            <span className="text-destructive flex-1">{words.failed}</span>
            <Button size="xs" variant="ghost" onClick={() => setShowDetails((v) => !v)}>
              {showDetails ? "Hide error" : "Show error"}
            </Button>
            {canManage && (
              <Button size="xs" variant="outline" onClick={onRunLive}>
                <RefreshCw />
                Try again
              </Button>
            )}
          </>
        )}

        {liveStatus === "done" && liveAddress && (
          <>
            <span className="text-muted-foreground flex-1">Choose what to show</span>
            <span className="border-border flex rounded-md border p-0.5">
              {(["live", "quick"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setView(option)}
                  className={`rounded px-2.5 py-0.5 ${view === option ? "bg-muted font-medium" : "text-muted-foreground"}`}
                >
                  {option === "live" ? words.live : "Browser preview"}
                </button>
              ))}
            </span>
          </>
        )}

        {liveStatus === "idle" && (
          <>
            <span className="text-muted-foreground min-w-0 flex-1">{words.hint}</span>
            {canManage && (
              <Button size="xs" variant="outline" onClick={onRunLive}>
                {words.button}
              </Button>
            )}
          </>
        )}
      </div>

      {/* Progress or error details (the in-browser preview below keeps working) */}
      {showDetails && liveStatus === "running" && (
        <div className="border-border max-h-48 shrink-0 overflow-auto border-b px-4 py-3">
          <LiveSteps steps={liveSteps} />
        </div>
      )}
      {showDetails && liveStatus === "error" && (
        <div className="border-border max-h-48 shrink-0 overflow-auto border-b px-4 py-3">
          {/* Plain text only: the message can contain output from the agent's code */}
          <pre className="text-muted-foreground font-mono text-xs leading-relaxed whitespace-pre-wrap">
            {liveError || "Something went wrong."}
          </pre>
        </div>
      )}

      {showLive ? (
        <LiveFrame url={liveAddress} title={artifact.title} />
      ) : (
        <InstantPreview artifact={artifact} />
      )}
    </>
  );
}
