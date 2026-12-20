// The big "404", "403" or "500". The middle digit is the Mindrel line, and each variant tells its story:
//   lost   (404) the line trails off into dots
//   wall   (403) the line stops at a wall
//   broken (500) the line breaks and the second half slips down

export type ErrorVariant = "lost" | "wall" | "broken";

const LABELS: Record<ErrorVariant, string> = { lost: "404", wall: "403", broken: "500" };
const DIGITS: Record<ErrorVariant, [string, string]> = {
  lost: ["4", "4"],
  wall: ["4", "3"],
  broken: ["5", "0"],
};

const digitClass = "font-heading fill-current text-[150px] font-bold tracking-tighter";
const lineProps = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

export function ErrorGraphic({ variant }: { variant: ErrorVariant }) {
  const [left, right] = DIGITS[variant];

  return (
    <svg
      viewBox="0 0 520 170"
      role="img"
      aria-label={LABELS[variant]}
      className="text-foreground block h-auto w-full max-w-[520px]"
    >
      <text x="0" y="150" className={digitClass}>
        {left}
      </text>
      <text x="380" y="150" className={digitClass}>
        {right}
      </text>

      {variant === "lost" && (
        <>
          <path {...lineProps} d="M170 128 L205 52 L232 106 L259 52" />
          <path
            {...lineProps}
            d="M259 52 L292 128 L356 128"
            strokeDasharray="2 14"
            opacity={0.45}
          />
          <circle cx="366" cy="128" r="5.5" className="fill-signal" />
        </>
      )}

      {variant === "wall" && (
        <>
          <path {...lineProps} d="M150 128 L185 52 L212 106 L239 52 L270 128" />
          <path {...lineProps} d="M280 128 L326 128" strokeDasharray="2 14" opacity={0.45} />
          <rect x="340" y="34" width="7" height="110" rx="3.5" className="fill-signal" />
        </>
      )}

      {variant === "broken" && (
        <>
          <path {...lineProps} d="M150 128 L185 52 L212 92" />
          <path {...lineProps} d="M222 118 L249 70 L282 144 L330 144" />
          <circle cx="342" cy="144" r="5.5" className="fill-destructive" />
        </>
      )}
    </svg>
  );
}
