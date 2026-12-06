import { AppWindow, ChevronRight } from "lucide-react";
import type { ChatArtifact } from "@/lib/types";

interface ArtifactCardProps {
  artifact: ChatArtifact;
  isActive: boolean;
  onClick: () => void;
}

// The clickable card inside a chat message that opens the preview panel.
export function ArtifactCard({ artifact, isActive, onClick }: ArtifactCardProps) {
  const fileCount = Object.keys(artifact.files).length;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full max-w-md items-center gap-3 rounded-xl border bg-muted p-2.5 text-left transition-colors hover:border-foreground/40 ${
        isActive ? "border-foreground" : "border-foreground/20"
      }`}
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-foreground/15 bg-background">
        <AppWindow className="size-4.5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium">{artifact.title}</span>
        <span className="block text-xs text-muted-foreground">
          App · {fileCount} {fileCount === 1 ? "file" : "files"}
        </span>
      </span>
      <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
    </button>
  );
}