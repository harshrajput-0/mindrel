"use client";

import { useState } from "react";
import { ExternalLink, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PREVIEW_HOST_SUFFIX } from "@/lib/constants";
import type { BuildStep } from "@/lib/types";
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

// The app running in the sandbox (Next.js "go live", or a React app built as a real project)
export function LiveFrame({ url, title }: { url: string; title: string }) {
  const [reloadCount, setReloadCount] = useState(0); // changing this reloads the iframe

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
          {url}
        </p>
        <Button variant="ghost" size="icon-sm" asChild>
          <a href={url} target="_blank" rel="noreferrer" aria-label="Open in new tab">
            <ExternalLink />
          </a>
        </Button>
      </div>

      {/* The app is third-party content. It is on its own address (the sandbox), so it
          cannot reach this page. allow-same-origin only applies to that sandbox address. */}
      <iframe
        key={reloadCount}
        src={url}
        title={title}
        sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals"
        referrerPolicy="no-referrer"
        className="min-h-0 w-full flex-1 bg-white"
      />
    </>
  );
}

// What "going live" is doing right now
export function LiveSteps({ steps }: { steps: BuildStep[] }) {
  if (steps.length === 0) return <p className="text-muted-foreground text-[13px]">Starting…</p>;
  return (
    <>
      {withAttempts(steps).map(({ step, attempt }) => (
        <StepRow key={step.id} step={step} attempt={attempt} />
      ))}
    </>
  );
}
