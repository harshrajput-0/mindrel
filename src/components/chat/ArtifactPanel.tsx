"use client";

import { useState } from "react";
import { X, ExternalLink, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { ChatArtifact } from "@/lib/types";

interface ArtifactPanelProps {
  artifact: ChatArtifact;
  onClose: () => void;
}

// Right-hand panel: "Preview" shows the live app, "Code" shows the files.
// On mobile it covers the whole screen; on desktop it sits beside the chat.
export function ArtifactPanel({ artifact, onClose }: ArtifactPanelProps) {
  const filePaths = Object.keys(artifact.files);
  const [selectedFile, setSelectedFile] = useState(filePaths[0] ?? "");
  const [reloadCount, setReloadCount] = useState(0); // changing this reloads the iframe

  return (
    <aside className="bg-background md:border-border fixed inset-0 z-50 flex flex-col md:sticky md:top-13 md:z-auto md:h-[calc(100svh-3.25rem)] md:w-1/2 md:max-w-3xl md:self-start md:border-l">
      <Tabs defaultValue="preview" className="min-h-0 flex-1 gap-0">
        {/* Top bar */}
        <div className="border-border flex h-13 shrink-0 items-center gap-2 border-b px-3">
          <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Close panel">
            <X />
          </Button>
          <p className="min-w-0 flex-1 truncate text-sm font-medium">{artifact.title}</p>
          <TabsList>
            <TabsTrigger value="preview">Preview</TabsTrigger>
            <TabsTrigger value="code">Code</TabsTrigger>
          </TabsList>
        </div>

        {/* Preview tab */}
        <TabsContent value="preview" className="flex min-h-0 flex-1 flex-col">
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
              {artifact.url || "No preview available"}
            </p>
            {artifact.url && (
              <Button variant="ghost" size="icon-sm" asChild>
                <a
                  href={artifact.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Open in new tab"
                >
                  <ExternalLink />
                </a>
              </Button>
            )}
          </div>

          {artifact.url ? (
            <iframe
              key={reloadCount}
              src={artifact.url}
              title={artifact.title}
              className="min-h-0 w-full flex-1 bg-white"
            />
          ) : (
            <p className="text-muted-foreground p-6 text-sm">
              The agent did not return a preview link.
            </p>
          )}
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
              <pre className="min-w-0 flex-1 overflow-auto p-3 font-mono text-xs leading-6">
                {artifact.files[selectedFile]}
              </pre>
            </>
          )}
        </TabsContent>
      </Tabs>
    </aside>
  );
}
