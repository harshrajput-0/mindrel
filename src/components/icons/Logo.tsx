import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * The symbol on its own. Use anywhere you only want the mark —
 * favicons, loading states, an icon-only nav rail, etc.
 */
export function LogoMark({ className, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      stroke="currentColor"
      strokeWidth={3.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("h-6.5 w-6.5 shrink-0", className)}
      {...props}
    >
      <path d="M6 28 L14 10 L20 22 L26 10 L34 28" />
    </svg>
  );
}

export interface LogoProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Render only the mark, no wordmark — same markup/spacing either way,
   * so nothing shifts when you toggle this.
   */
  iconOnly?: boolean;
  markClassName?: string;
  textClassName?: string;
}

/**
 * Full logo lockup — mark + wordmark, side by side.
 * Pass `iconOnly` to collapse it down to just the mark.
 */
export function Logo({
  iconOnly = false,
  className,
  markClassName,
  textClassName,
  ...props
}: LogoProps) {
  return (
    <div className={cn("flex min-w-0 items-center gap-2 overflow-hidden", className)} {...props}>
      <span
        className={cn(
          "text-sidebar-foreground flex h-6.5 w-6.5 shrink-0 items-center justify-center",
          markClassName,
        )}
      >
        <LogoMark />
      </span>
      {iconOnly && <span className="sr-only">Mindrel</span>}
      {!iconOnly && (
        <span
          className={cn(
            "font-heading text-md text-sidebar-foreground truncate leading-none font-semibold tracking-tight",
            textClassName,
          )}
        >
          Mindrel
        </span>
      )}
    </div>
  );
}
