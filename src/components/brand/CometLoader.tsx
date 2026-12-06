import { cn } from "@/lib/utils";

interface LoaderProps {
  size?: number; // in pixels
  className?: string;
}

const MARK = "M6 28 L14 10 L20 22 L26 10 L34 28";

// Mindrel mark with a light "comet" running along it.
// Use it for: thinking / waiting for a reply.
export function CometLoader({ size = 15, className }: LoaderProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      width={size}
      height={size}
      className={cn("shrink-0 overflow-visible text-foreground", className)}
      role="img"
      aria-label="Thinking"
    >
      <path className="mk-track" d={MARK} />
      <path className="mk-comet" d={MARK} />
    </svg>
  );
}
