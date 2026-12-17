import { AppWindow, ChevronRight } from "lucide-react";
import type { ChatArtifact } from "@/lib/types";
import { KIND_LABELS } from "@/lib/project";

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
      className={`bg-muted hover:border-foreground/40 flex w-full max-w-md items-center gap-3 rounded-xl border p-2.5 text-left transition-colors ${
        isActive ? "border-foreground" : "border-foreground/20"
      }`}
    >
      <span className="border-foreground/15 bg-background grid size-9 shrink-0 place-items-center rounded-lg border">
        <AppWindow className="size-4.5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium">{artifact.title}</span>
        <span className="text-muted-foreground block text-xs">
          {KIND_LABELS[artifact.kind]} · {fileCount} {fileCount === 1 ? "file" : "files"}
          {artifact.incomplete && " · incomplete"}
          {artifact.liveStatus === "running" && " · going live…"}
          {artifact.liveStatus === "done" && " · live"}
        </span>
      </span>
      <ChevronRight className="text-muted-foreground size-4 shrink-0" />
    </button>
  );
}
