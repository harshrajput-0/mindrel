import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Action } from "@/lib/types";

interface PageHeroProps {
  eyebrow?: string;
  title: string;
  description: string;
  actions?: Action[];
  /** "lg" for the landing page, "md" for inner pages. Defaults to "md". */
  size?: "lg" | "md";
  className?: string;
}

/**
 * Generic centered hero used by the landing, about, and FAQ pages.
 * Pure presentation — all copy comes in via props from lib/data/*.
 */
export function PageHero({
  eyebrow,
  title,
  description,
  actions,
  size = "md",
  className,
}: PageHeroProps) {
  return (
    <section
      className={cn(
        "px-6 text-center",
        size === "lg" ? "py-24 sm:py-28" : "py-16 sm:py-20",
        className,
      )}
    >
      <div className="mx-auto max-w-2xl">
        {eyebrow && (
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {eyebrow}
          </p>
        )}
        <h1
          className={cn(
            "font-semibold tracking-tight",
            size === "lg" ? "text-4xl sm:text-5xl" : "text-3xl sm:text-4xl",
          )}
        >
          {title}
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
          {description}
        </p>

        {actions && actions.length > 0 && (
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {actions.map((action) => (
              <Button
                key={action.label}
                asChild
                variant={action.variant === "outline" ? "outline" : "default"}
                size="lg"
              >
                <Link href={action.href}>{action.label}</Link>
              </Button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
