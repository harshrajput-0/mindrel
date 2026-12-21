import { JoinedGrid } from "@/components/public/JoinedGrid";
import { Wrap } from "@/components/public/Wrap";
import type { Stat } from "@/lib/types";

interface StatsRowProps {
  stats: Stat[];
}

export function StatsRow({ stats }: StatsRowProps) {
  return (
    <section className="pt-16 lg:pt-24">
      <Wrap>
        <JoinedGrid cols={3}>
          {stats.map((stat) => (
            <div key={stat.label} className="bg-card px-8 py-10 lg:px-10">
              <div className="font-heading text-signal text-[clamp(2.4rem,3.6vw,3.4rem)] leading-none font-semibold tracking-tight">
                {stat.value}
              </div>
              <div className="text-muted-foreground mt-4 text-[15px] leading-relaxed">
                {stat.label}
              </div>
            </div>
          ))}
        </JoinedGrid>
      </Wrap>
    </section>
  );
}
