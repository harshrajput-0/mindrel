import { cn } from "@/lib/utils";

// Three copies of the Mindrel "M" line. The front one is drawn first, the others
// follow a moment later and fade out. The animation lives in globals.css (.trace-path).
const LINES = [
  { d: "M60 400 L170 110 L255 280 L340 110 L450 400", opacity: 0.14, delay: "0.55s" },
  { d: "M100 400 L210 90 L295 260 L380 90 L490 400", opacity: 0.3, delay: "0.3s" },
  { d: "M140 400 L250 70 L335 240 L420 70 L530 400", opacity: 1, delay: "0.1s" },
];

export function TraceLines({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 600 420"
      aria-hidden="true"
      className={cn("text-foreground pointer-events-none", className)}
    >
      {LINES.map((line) => (
        <path
          key={line.d}
          d={line.d}
          fill="none"
          stroke="currentColor"
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="trace-path"
          style={{ opacity: line.opacity, animationDelay: line.delay }}
        />
      ))}
      <circle cx="530" cy="400" r="9" className="trace-dot fill-signal" />
    </svg>
  );
}
