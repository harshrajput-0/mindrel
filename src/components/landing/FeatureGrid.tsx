import type { Feature } from "@/lib/types";

interface FeatureGridProps {
  features: Feature[];
}

export function FeatureGrid({ features }: FeatureGridProps) {
  return (
    <section className="border-border bg-muted/40 border-y px-6 py-16">
      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 sm:grid-cols-3">
        {features.map((feature) => {
          const Icon = feature.icon;
          return (
            <div key={feature.title}>
              <div className="border-border bg-background mb-3.5 flex h-10 w-10 items-center justify-center rounded-[10px] border">
                <Icon className="text-foreground h-4.5 w-4.5" strokeWidth={1.8} />
              </div>
              <h3 className="mb-1.5 text-[15.5px] font-semibold">{feature.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{feature.body}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
