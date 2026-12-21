import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Wrap } from "@/components/public/Wrap";

interface CtaBannerProps {
  title?: string;
  description: string;
  actionLabel: string;
  actionHref: string;
  /** Optional second button, shown as an outline button */
  secondaryLabel?: string;
  secondaryHref?: string;
}

/** The closing band at the bottom of the public pages: accent glow, one or two buttons. */
export function CtaBanner({
  title,
  description,
  actionLabel,
  actionHref,
  secondaryLabel,
  secondaryHref,
}: CtaBannerProps) {
  return (
    <section className="border-border relative mt-28 overflow-hidden border-t py-27.5 text-center">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_80%_at_50%_100%,var(--signal-soft),transparent_70%)]"
      />
      <Wrap className="relative">
        {title && (
          <h2 className="font-heading mb-4 text-[clamp(1.9rem,3vw,2.9rem)] font-semibold">
            {title}
          </h2>
        )}
        <p className="text-muted-foreground mx-auto mb-9 max-w-[60ch] text-[16.5px] leading-relaxed">
          {description}
        </p>
        <div className="flex flex-wrap justify-center gap-3.5">
          <Button asChild size="lg" className="h-13 rounded-xl px-7 text-[15.5px]">
            <Link href={actionHref}>{actionLabel}</Link>
          </Button>
          {secondaryLabel && secondaryHref && (
            <Button
              asChild
              variant="outline"
              size="lg"
              className="h-13 rounded-xl px-7 text-[15.5px]"
            >
              <Link href={secondaryHref}>{secondaryLabel}</Link>
            </Button>
          )}
        </div>
      </Wrap>
    </section>
  );
}
