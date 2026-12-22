"use client";

import { useRef, useState } from "react";
import { X, Download, TriangleAlert, MessageSquare, Maximize2, Eye, Code } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { ChatArtifact } from "@/lib/types";
import { HybridPreview } from "./HybridPreview";
import { InstantPreview } from "./InstantPreview";
import { BackendCard } from "./BackendCard";
import { CodeView } from "./CodeView";
import { PANEL_MIN_PX, CHAT_MIN_PX, PANEL_SNAP_PX } from "@/lib/constants";

interface ArtifactPanelProps {
  artifact: ChatArtifact;
  initialFile?: string;
  onClose: () => void;
  onRunLive: () => void;
  onContinue: () => void;
}

// Right-hand panel: "Preview" shows the live app, "Code" shows the files.
// On mobile it covers the whole screen; on desktop it sits beside the chat.
export function ArtifactPanel({
  artifact,
  initialFile,
  onClose,
  onRunLive,
  onContinue,
}: ArtifactPanelProps) {
  const filePaths = Object.keys(artifact.files);

  // destructure initialFile in the component's parameters, then:
  const [selectedFile, setSelectedFile] = useState(
    initialFile && filePaths.includes(initialFile) ? initialFile : (filePaths[0] ?? ""),
  );

  // To extend the artifact
  const asideRef = useRef<HTMLElement>(null);
  const [width, setWidth] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(false);

  const showChat = () => {
    setExpanded(false);
    setWidth(null); // 50/50
  };

  const onDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const row = asideRef.current?.parentElement; // chat + panel row (the sidebar is outside it)
    if (!row) return;

    const rect = row.getBoundingClientRect();
    const chatWidth = e.clientX - rect.left; // how wide the chat would be at the mouse position
    const panelWidth = rect.right - e.clientX;

    if (chatWidth < CHAT_MIN_PX - PANEL_SNAP_PX) {
      setExpanded(true); // pushed past the minimum: snap to full width
      return;
    }
    setExpanded(false);
    // Between the snap point and the minimum, the chat stays at its minimum width
    setWidth(Math.max(Math.min(panelWidth, rect.width - CHAT_MIN_PX), PANEL_MIN_PX));
  };

  const panelWidth = expanded ? "100%" : width ? `${width}px` : "50%";

  return (
    <aside
      ref={asideRef}
      style={
        {
          "--panel-w": panelWidth,
          "--panel-max": expanded ? "100%" : `calc(100% - ${CHAT_MIN_PX}px)`,
        } as React.CSSProperties
      }
      className="bg-background md:border-border fixed inset-0 z-50 flex flex-col md:relative md:inset-auto md:z-auto md:h-full md:w-(--panel-w) md:max-w-(--panel-max) md:shrink-0 md:border-l"
    >
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize panel"
        onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
        onPointerMove={onDrag}
        onDoubleClick={showChat}
        className="hover:bg-primary/30 active:bg-primary/40 absolute inset-y-0 left-0 z-10 hidden w-1.5 cursor-col-resize touch-none transition-colors md:block"
      />
      <Tabs defaultValue={initialFile ? "code" : "preview"} className="min-h-0 flex-1 gap-0">
        {/* Top bar */}
        <div className="border-border flex h-13 shrink-0 items-center gap-2 border-b px-3">
          <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Close panel">
            <X />
          </Button>
          <p className="min-w-0 flex-1 truncate text-sm font-medium">{artifact.title}</p>
          {/* The server only allows the zip for runs you own, old runs have no owner */}
          <TabsList>
            <TabsTrigger value="preview" aria-label="Preview" title="Preview">
              <Eye />
            </TabsTrigger>
            <TabsTrigger value="code" aria-label="Code" title="Code">
              <Code />
            </TabsTrigger>
          </TabsList>

          {artifact.canManage && filePaths.length > 0 && (
            <Button variant="outline" size="sm" asChild>
              <a href={`/api/runs/${artifact.runId}/zip`} download>
                <Download />
                <span className="hidden sm:inline">Download .zip</span>
              </a>
            </Button>
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={expanded ? showChat : () => setExpanded(true)}
            className="hidden md:inline-flex"
          >
            {expanded ? <MessageSquare className="mr-2" /> : <Maximize2 className="mr-2" />}
            {expanded ? "Show chat" : "Expand"}
          </Button>
        </div>
        {/* A build that stopped early: the files so far are here, the preview may not work yet */}
        {artifact.incomplete && (
          <div className="flex shrink-0 items-center gap-2 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-700 dark:text-amber-400">
            <TriangleAlert className="size-3.5 shrink-0" />
            <span className="min-w-0 flex-1">
              Incomplete
              {artifact.progress
                ? `: ${artifact.progress.done} of ${artifact.progress.total} files`
                : ""}
              . The preview may not work yet.
            </span>
            {artifact.canContinue && (
              <Button size="xs" variant="outline" onClick={onContinue}>
                Continue building
              </Button>
            )}
          </div>
        )}
        {/* Preview tab */}
        <TabsContent value="preview" className="flex min-h-0 flex-1 flex-col">
          {/* Websites preview right away. React and Next.js apps have an in-browser preview AND a real
              sandbox build. A backend is only code to download and run. */}
          {artifact.kind === "static" && <InstantPreview artifact={artifact} />}
          {(artifact.kind === "react" || artifact.kind === "next") && (
            <HybridPreview artifact={artifact} onRunLive={onRunLive} />
          )}
          {artifact.kind === "express" && <BackendCard artifact={artifact} />}
        </TabsContent>
        {/* Code tab */}
        <TabsContent value="code" className="flex min-h-0 flex-1">
          {filePaths.length === 0 ? (
            <p className="text-muted-foreground p-6 text-sm">No files to show.</p>
          ) : (
            <>
              <div className="border-border w-36 shrink-0 overflow-auto border-r p-2 sm:w-44">
                {filePaths.map((path) => (
                  <button
                    key={path}
                    type="button"
                    onClick={() => setSelectedFile(path)}
                    title={path}
                    className={`block w-full truncate rounded-md px-2 py-1 text-left font-mono text-xs ${
                      path === selectedFile
                        ? "bg-muted text-foreground"
                        : "text-muted-foreground hover:bg-accent"
                    }`}
                  >
                    {path}
                  </button>
                ))}
              </div>
              <CodeView code={artifact.files[selectedFile]} path={selectedFile} />
            </>
          )}
        </TabsContent>
      </Tabs>
    </aside>
  );
}
