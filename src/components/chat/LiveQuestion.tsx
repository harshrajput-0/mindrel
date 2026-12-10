import { Button } from "@/components/ui/button";

interface LiveQuestionProps {
  onRun: () => void;
  onDismiss: () => void;
}

// Shown under the artifact card after a build that has not been run live yet.
export function LiveQuestion({ onRun, onDismiss }: LiveQuestionProps) {
  return (
    <div className="border-border bg-card flex w-full max-w-md flex-col gap-2.5 rounded-xl border p-3">
      <div>
        <p className="text-sm font-medium">Want to see it running live?</p>
        <p className="text-muted-foreground text-xs">
          Installs the packages, builds the app, and fixes build errors.
        </p>
      </div>
      <div className="flex gap-2">
        <Button size="sm" onClick={onRun}>
          Run in sandbox
        </Button>
        <Button size="sm" variant="ghost" onClick={onDismiss}>
          Not now
        </Button>
      </div>
    </div>
  );
}
