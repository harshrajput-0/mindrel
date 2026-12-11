"use client";

import { useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { buildPreviewDocument, listNextRoutes } from "@/lib/preview-document";
import type { ChatArtifact } from "@/lib/types";

interface InstantPreviewProps {
  artifact: ChatArtifact;
}

const LABELS = {
  static: "Website running in your browser",
  react: "React app running in your browser",
  next: "Quick preview in your browser (no server)",
  express: "",
} as const;

// The in-browser preview: websites, React apps and (limited) Next.js apps.
// No sandbox: the files are put into ONE html document and shown in an iframe.
export function InstantPreview({ artifact }: InstantPreviewProps) {
  const [reloadCount, setReloadCount] = useState(0); // changing this restarts the page
  const [path, setPath] = useState("/"); // the Next.js page to open first

  const routes = useMemo(
    () => (artifact.kind === "next" ? listNextRoutes(artifact.files) : []),
    [artifact.kind, artifact.files],
  );
  const document = useMemo(
    () => buildPreviewDocument(artifact.kind, artifact.files, { path }),
    [artifact.kind, artifact.files, path],
  );

  if (document === null) return null;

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
        <p className="text-muted-foreground min-w-0 flex-1 truncate text-xs">
          {LABELS[artifact.kind]}
        </p>
        {routes.length > 1 && (
          <select
            value={routes.includes(path) ? path : routes[0]}
            onChange={(e) => setPath(e.target.value)}
            aria-label="Page to show"
            className="border-border bg-background rounded-md border px-2 py-1 text-xs"
          >
            {routes.map((route) => (
              <option key={route} value={route}>
                {route}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* This is agent-written code, so it is locked in:
          - allow-scripts lets the page run its own JavaScript
          - there is NO allow-same-origin, so the page cannot touch Mindrel, its cookies or storage
          There is also no "open in new tab" button on purpose: a new tab would run on Mindrel's own address. */}
      <iframe
        key={`${reloadCount}-${path}`}
        srcDoc={document}
        title={artifact.title}
        sandbox="allow-scripts allow-forms allow-modals allow-popups"
        referrerPolicy="no-referrer"
        className="min-h-0 w-full flex-1 bg-white"
      />
    </>
  );
}
