import { cn } from "@/lib/utils";

interface LoaderProps {
  size?: number; // in pixels
  className?: string;
}

// Mindrel mark built from four pieces that slide into place and repeat.
// Use it for: a big job that is running (for example building an app).
export function AssembleLoader({ size = 15, className }: LoaderProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      width={size}
      height={size}
      className={cn("text-foreground shrink-0 overflow-visible", className)}
      role="img"
      aria-label="Working"
    >
      <path className="mk-seg mk-seg1" d="M6 28 L14 10" />
      <path className="mk-seg mk-seg2" d="M14 10 L20 22" />
      <path className="mk-seg mk-seg3" d="M20 22 L26 10" />
      <path className="mk-seg mk-seg4" d="M26 10 L34 28" />
    </svg>
  );
}
