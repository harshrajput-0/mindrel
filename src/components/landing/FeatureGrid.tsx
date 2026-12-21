import { InlineCode } from "@/components/public/InlineCode";
import { JoinedGrid } from "@/components/public/JoinedGrid";
import { SectionHead } from "@/components/public/SectionHead";
import { Wrap } from "@/components/public/Wrap";
import type { Feature } from "@/lib/types";

interface FeatureGridProps {
  eyebrow?: string;
  title: string;
  description?: string;
  features: Feature[];
}

export function FeatureGrid({ eyebrow, title, description, features }: FeatureGridProps) {
  return (
    <section id="features" className="pt-24 lg:pt-32">
      <Wrap>
        <SectionHead eyebrow={eyebrow} title={title} description={description} />
        <JoinedGrid cols={4}>
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div key={feature.title} className="bg-card p-8">
                <div className="bg-signal-soft text-signal mb-6 flex size-12 items-center justify-center rounded-xl">
                  <Icon className="size-5.5" strokeWidth={1.8} />
                </div>
                <h3 className="font-heading mb-3 text-[19px] font-semibold">
                  <InlineCode text={feature.title} />
                </h3>
                <p className="text-muted-foreground text-[15px] leading-relaxed">
                  <InlineCode text={feature.body} />
                </p>
              </div>
            );
          })}
        </JoinedGrid>
      </Wrap>
    </section>
  );
}
