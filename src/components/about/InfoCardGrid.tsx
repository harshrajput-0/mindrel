import { JoinedGrid } from "@/components/public/JoinedGrid";
import { SectionHead } from "@/components/public/SectionHead";
import { Wrap } from "@/components/public/Wrap";
import { cn } from "@/lib/utils";
import type { InfoCard } from "@/lib/types";

interface InfoCardGridProps {
  eyebrow?: string;
  title?: string;
  cards: InfoCard[];
  className?: string;
}

/** Numbered 3-up cards on one shared border. Used on About and Developer. */
export function InfoCardGrid({ eyebrow, title, cards, className }: InfoCardGridProps) {
  return (
    <section className={cn("pt-24 lg:pt-28", className)}>
      <Wrap>
        {title && <SectionHead eyebrow={eyebrow} title={title} />}
        <JoinedGrid cols={3}>
          {cards.map((card, i) => (
            <div key={card.title} className="bg-card p-8 lg:p-10">
              <span className="text-signal font-mono text-[13px] font-semibold">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="font-heading mt-4 mb-3 text-xl font-semibold">{card.title}</h3>
              <p className="text-muted-foreground text-[15px] leading-relaxed">{card.body}</p>
            </div>
          ))}
        </JoinedGrid>
      </Wrap>
    </section>
  );
}
