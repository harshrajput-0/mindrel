import { Fragment } from "react";
import { cn } from "@/lib/utils";

/** The little grey chip used for commands like /build inside a sentence. */
export function CodeChip({ className, ...props }: React.ComponentProps<"code">) {
  return (
    <code
      className={cn(
        "border-border bg-muted rounded-md border px-1.75 py-px font-mono text-[0.86em]",
        className,
      )}
      {...props}
    />
  );
}

/**
 * Copy lives in lib/data as plain strings. Put `backticks` around a word there
 * and it shows up here as a code chip.
 */
export function InlineCode({ text }: { text: string }) {
  return (
    <>
      {text
        .split("`")
        .map((part, i) =>
          i % 2 === 1 ? <CodeChip key={i}>{part}</CodeChip> : <Fragment key={i}>{part}</Fragment>,
        )}
    </>
  );
}
