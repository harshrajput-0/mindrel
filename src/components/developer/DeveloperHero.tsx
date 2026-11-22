interface DeveloperHeroProps {
  eyebrow: string;
  title: string;
  description: string;
}

export function DeveloperHero({ eyebrow, title, description }: DeveloperHeroProps) {
  return (
    <section className="px-6 py-20 text-center">
      <div className="mx-auto max-w-xl">
        <div className="mx-auto mb-5 h-18 w-18 rounded-full border border-border bg-muted" />
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {eyebrow}
        </p>
        <h1 className="mb-3.5 text-[34px] font-semibold leading-tight tracking-tight">{title}</h1>
        <p className="text-[15.5px] leading-relaxed text-muted-foreground">{description}</p>
      </div>
    </section>
  );
}
