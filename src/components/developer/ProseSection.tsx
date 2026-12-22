import { Wrap } from "@/components/public/Wrap";

interface ProseSectionProps {
  eyebrow?: string;
  title: string;
  paragraphs: string[];
}

/** Title on the left, paragraphs on the right. E.g. "Why this exists". */
export function ProseSection({ eyebrow, title, paragraphs }: ProseSectionProps) {
  return (
    <section className="pt-24 lg:pt-28">
      <Wrap>
        <div className="grid gap-8 lg:grid-cols-[5fr_7fr] lg:gap-20">
          <div>
            {eyebrow && (
              <p className="text-signal mb-3.5 text-[13px] font-semibold tracking-[0.08em] uppercase">
                {eyebrow}
              </p>
            )}
            <h2 className="font-heading text-[clamp(1.75rem,2.6vw,2.5rem)] font-semibold">
              {title}
            </h2>
          </div>
          <div className="max-w-[68ch]">
            {paragraphs.map((paragraph, i) => (
              <p
                key={i}
                className="text-muted-foreground text-[17px] leading-relaxed not-last:mb-5"
              >
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </Wrap>
    </section>
  );
}
