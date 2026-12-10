"use client";

import { useState } from "react";
import { ExternalLink, Play, RefreshCw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PREVIEW_HOST_SUFFIX } from "@/lib/constants";
import type { ChatArtifact } from "@/lib/types";
import { StepRow, withAttempts } from "./BuildActivity";

// The preview address comes from our own database, but we still only show
// https addresses on the sandbox host. Anything else is never put in the iframe.
export function isSafePreviewUrl(url: string | null): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && parsed.hostname.endsWith(PREVIEW_HOST_SUFFIX);
  } catch {
    return false;
  }
}

interface LivePreviewProps {
  artifact: ChatArtifact;
  onRunLive: () => void;
}

// The "Preview" tab. It shows one of four things:
//   going live (progress)  /  live error (with Try again)  /  the live app  /  a "Run live" card
export function LivePreview({ artifact, onRunLive }: LivePreviewProps) {
  const [reloadCount, setReloadCount] = useState(0); // changing this reloads the iframe
  const { liveStatus, liveUrl, liveError, liveSteps, canManage } = artifact;

  // (c) Going live: show what is happening
  if (liveStatus === "running") {
    return (
      <div className="flex-1 overflow-auto p-5">
        <p className="mb-1 text-sm font-medium">Going live</p>
        <p className="text-muted-foreground mb-3 text-xs">
          This takes a minute or two. You can close this panel, it keeps going.
        </p>
        {liveSteps.length === 0 && <p className="text-muted-foreground text-[13px]">Starting…</p>}
        {withAttempts(liveSteps).map(({ step, attempt }) => (
          <StepRow key={step.id} step={step} attempt={attempt} />
        ))}
      </div>
    );
  }

  // Going live failed: show why, and let the person try again
  if (liveStatus === "error") {
    return (
      <div className="flex-1 overflow-auto p-5">
        <div className="border-destructive/30 bg-destructive/5 rounded-xl border p-4">
          <p className="text-destructive mb-1 flex items-center gap-2 text-sm font-medium">
            <TriangleAlert className="size-4" />
            Could not run the app live
          </p>
          {/* Plain text only: the message can contain output from the agent's code */}
          <pre className="text-muted-foreground mb-3 max-h-64 overflow-auto font-mono text-xs leading-relaxed whitespace-pre-wrap">
            {liveError || "Something went wrong."}
          </pre>
          {canManage && (
            <Button size="sm" variant="outline" onClick={onRunLive}>
              <RefreshCw />
              Try again
            </Button>
          )}
        </div>
      </div>
    );
  }

  // (a) The live app
  if (liveStatus === "done" && isSafePreviewUrl(liveUrl)) {
    return (
      <>
        <div className="border-border flex shrink-0 items-center gap-2 border-b px-3 py-2">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setReloadCount((n) => n + 1)}
            aria-label="Reload preview"
          >
            <RefreshCw />
          </Button>
          <p className="bg-muted text-muted-foreground min-w-0 flex-1 truncate rounded-md px-2.5 py-1 font-mono text-xs">
            {liveUrl}
          </p>
          <Button variant="ghost" size="icon-sm" asChild>
            <a href={liveUrl} target="_blank" rel="noreferrer" aria-label="Open in new tab">
              <ExternalLink />
            </a>
          </Button>
        </div>

        {/* The app is third-party content. It is on its own address (the sandbox), so it
            cannot reach this page. allow-same-origin only applies to that sandbox address. */}
        <iframe
          key={reloadCount}
          src={liveUrl}
          title={artifact.title}
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals"
          referrerPolicy="no-referrer"
          className="min-h-0 w-full flex-1 bg-white"
        />
      </>
    );
  }

  // (b) Not live yet: offer to run it
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
      <span className="bg-muted grid size-10 place-items-center rounded-full">
        <Play className="size-4" />
      </span>
      <div>
        <p className="text-sm font-medium">See it live</p>
        <p className="text-muted-foreground mt-1 text-xs">
          {canManage
            ? "Your code is ready. Run it in a sandbox to preview it."
            : "No preview is available for this app."}
        </p>
      </div>
      {canManage && (
        <Button size="sm" onClick={onRunLive}>
          Run live
        </Button>
      )}
    </div>
  );
}
