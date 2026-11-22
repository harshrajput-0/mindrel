import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { InfoCard } from "@/lib/types";

interface InfoCardGridProps {
  title?: string;
  cards: InfoCard[];
  className?: string;
}

/** Reusable 3(ish)-up grid of title/body cards — used on About and Developer pages. */
export function InfoCardGrid({ title, cards, className }: InfoCardGridProps) {
  return (
    <section className={cn("px-6 py-16", className)}>
      <div className="mx-auto max-w-4xl">
        {title && (
          <h2 className="mb-7 text-center text-2xl font-semibold tracking-tight">{title}</h2>
        )}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {cards.map((card) => (
            <Card key={card.title} className="rounded-xl">
              <CardContent className="p-5">
                <h3 className="mb-1.5 text-[15px] font-semibold">{card.title}</h3>
                <p className="text-[13.5px] leading-relaxed text-muted-foreground">
                  {card.body}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
