import type { Stat } from "@/lib/types";

interface StatsRowProps {
  stats: Stat[];
}

export function StatsRow({ stats }: StatsRowProps) {
  return (
    <section className="border-y border-border bg-muted/40 px-6 py-10">
      <div className="mx-auto flex max-w-3xl flex-wrap justify-around gap-6 text-center">
        {stats.map((stat) => (
          <div key={stat.label} className="max-w-40">
            <div className="text-[19px] font-semibold">{stat.value}</div>
            <div className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">
              {stat.label}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
