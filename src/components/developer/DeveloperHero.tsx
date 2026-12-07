interface DeveloperHeroProps {
  eyebrow: string;
  title: string;
  description: string;
}

export function DeveloperHero({ eyebrow, title, description }: DeveloperHeroProps) {
  return (
    <section className="px-6 py-20 text-center">
      <div className="mx-auto max-w-xl">
        <div className="border-border bg-muted mx-auto mb-5 h-18 w-18 rounded-full border" />
        <p className="text-muted-foreground mb-3 text-xs font-semibold tracking-wide uppercase">
          {eyebrow}
        </p>
        <h1 className="mb-3.5 text-[34px] leading-tight font-semibold tracking-tight">{title}</h1>
        <p className="text-muted-foreground text-[15.5px] leading-relaxed">{description}</p>
      </div>
    </section>
  );
}
