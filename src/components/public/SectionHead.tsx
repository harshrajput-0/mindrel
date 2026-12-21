import { cn } from "@/lib/utils";

interface SectionHeadProps {
  eyebrow?: string;
  title: string;
  description?: string;
  className?: string;
}

export function SectionHead({ eyebrow, title, description, className }: SectionHeadProps) {
  return (
    <div className={cn("mb-12 max-w-170", className)}>
      {eyebrow && (
        <p className="text-signal mb-3.5 text-[13px] font-semibold tracking-[0.08em] uppercase">
          {eyebrow}
        </p>
      )}
      <h2 className="font-heading text-[clamp(1.75rem,2.6vw,2.5rem)] font-semibold">{title}</h2>
      {description && (
        <p className="text-muted-foreground mt-3.5 text-base leading-relaxed">{description}</p>
      )}
    </div>
  );
}
