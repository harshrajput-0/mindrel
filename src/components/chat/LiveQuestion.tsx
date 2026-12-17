import { Button } from "@/components/ui/button";
import type { ProjectKind } from "@/lib/project";

interface LiveQuestionProps {
  kind: ProjectKind;
  onRun: () => void;
  onDismiss: () => void;
}

// Shown under the artifact card after a build that has not been run for real yet.
// Next.js apps: "see it running live". React apps: "build it as a real project" (their browser preview already works).
export function LiveQuestion({ kind, onRun, onDismiss }: LiveQuestionProps) {
  const isReact = kind === "react";

  return (
    <div className="border-border bg-card flex w-full max-w-md flex-col gap-2.5 rounded-xl border p-3">
      <div>
        <p className="text-sm font-medium">
          {isReact ? "Need more than a preview?" : "Want to see it running live?"}
        </p>
        <p className="text-muted-foreground text-xs">
          {isReact
            ? "Turn it into a real Vite project so it can use any package. The .zip then runs with npm install and npm run dev."
            : "Installs the packages, builds the app, and fixes build errors."}
        </p>
      </div>
      <div className="flex gap-2">
        <Button size="sm" onClick={onRun}>
          {isReact ? "Build as real project" : "Run in sandbox"}
        </Button>
        <Button size="sm" variant="ghost" onClick={onDismiss}>
          Not now
        </Button>
      </div>
    </div>
  );
}
