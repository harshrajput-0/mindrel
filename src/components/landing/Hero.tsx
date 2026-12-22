import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TraceLines } from "@/components/auth/TraceLines";
import { InlineCode } from "@/components/public/InlineCode";
import { Wrap } from "@/components/public/Wrap";
import { cn } from "@/lib/utils";
import type { Action } from "@/lib/types";

interface PageHeroProps {
  eyebrow?: string;
  title: string;
  /** Put `backticks` around a command to show it as a code chip */
  description: string;
  actions?: Action[];
  /** Small line under the buttons, e.g. "Completely free" */
  note?: string;
  /** Something to show beside the text on wide screens (the developer's profile card) */
  aside?: React.ReactNode;
  /** "lg" is the landing page hero: taller, bigger text, no bottom line. "md" is for inner pages. */
  size?: "lg" | "md";
  className?: string;
}

/**
 * Hero used by every public page. Left-aligned text, the traced Mindrel line behind it,
 * and the soft accent glow. All copy comes in as props from lib/data.
 */
export function PageHero({
  eyebrow,
  title,
  description,
  actions,
  note,
  aside,
  size = "md",
  className,
}: PageHeroProps) {
  const large = size === "lg";

  return (
    <section
      className={cn(
        "border-border relative overflow-hidden",
        large ? "flex min-h-[calc(100vh-4.875rem)] items-center py-16 lg:py-22" : "border-b",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-[-10%] top-[-30%] h-140 bg-[radial-gradient(60%_60%_at_50%_20%,var(--signal-soft),transparent_70%)]"
      />
      {!aside && (
        <TraceLines className="absolute top-1/2 right-[-2%] hidden w-[min(40%,640px)] -translate-y-1/2 opacity-50 lg:block" />
      )}

      <Wrap className="relative z-10">
        <div
          className={cn(
            "grid items-center gap-11 lg:gap-18",
            aside && "lg:grid-cols-[minmax(0,1fr)_minmax(320px,440px)]",
            !large && "py-16 lg:py-24",
          )}
        >
          <div className="max-w-215">
            {eyebrow && (
              <span className="border-border bg-muted text-muted-foreground rounded-pill mb-7 inline-flex items-center gap-2 border px-3.5 py-1.5 text-[13px]">
                <span className="bg-signal size-1.5 rounded-full" />
                {eyebrow}
              </span>
            )}
            <h1 className="font-heading max-w-[20ch] text-[clamp(2.4rem,4.2vw,4.1rem)] leading-[1.07] font-semibold tracking-[-0.03em]">
              {title}
            </h1>
            <p className="text-muted-foreground mt-6 max-w-[58ch] text-[18.5px] leading-relaxed">
              <InlineCode text={description} />
            </p>

            {actions && actions.length > 0 && (
              <div className="mt-9 flex flex-wrap items-center gap-3.5">
                {actions.map((action) => (
                  <Button
                    key={action.label}
                    asChild
                    variant={action.variant === "outline" ? "outline" : "default"}
                    size="lg"
                    className="h-13 rounded-xl px-7 text-[15.5px]"
                  >
                    <Link href={action.href}>{action.label}</Link>
                  </Button>
                ))}
              </div>
            )}
            {note && <p className="text-muted-foreground mt-6 text-[13.5px]">{note}</p>}
          </div>

          {aside}
        </div>
      </Wrap>

      {large && (
        <div className="text-muted-foreground absolute bottom-7 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1.5 text-[11.5px] tracking-wider uppercase lg:flex">
          Scroll
          <ChevronDown className="lp-cue size-4" />
        </div>
      )}
    </section>
  );
}
