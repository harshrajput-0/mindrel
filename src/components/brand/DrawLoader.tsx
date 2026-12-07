import { cn } from "@/lib/utils";

interface LoaderProps {
  size?: number; // in pixels
  className?: string;
}

// Mindrel mark that draws itself, holds, then erases. Repeats.
// Use it for: one small task in a list (for example writing a file).
export function DrawLoader({ size = 14, className }: LoaderProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      width={size}
      height={size}
      className={cn("text-foreground shrink-0 overflow-visible", className)}
      role="img"
      aria-label="Loading"
    >
      <path className="mk-draw" d="M6 28 L14 10 L20 22 L26 10 L34 28" />
    </svg>
  );
}
