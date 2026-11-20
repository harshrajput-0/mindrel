interface ProseSectionProps {
  title: string;
  paragraphs: string[];
}

/** Simple title + paragraphs block, e.g. "Why this exists" on the Developer page. */
export function ProseSection({ title, paragraphs }: ProseSectionProps) {
  return (
    <section className="border-y border-border bg-muted/40 px-6 py-14">
      <div className="mx-auto max-w-xl">
        <h2 className="mb-3.5 text-xl font-semibold">{title}</h2>
        {paragraphs.map((paragraph, i) => (
          <p
            key={i}
            className="text-[14.5px] leading-relaxed text-muted-foreground not-last:mb-4"
          >
            {paragraph}
          </p>
        ))}
      </div>
    </section>
  );
}
