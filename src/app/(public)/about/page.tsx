import { PageHero } from "@/pages/landing/Hero";
import { StatsRow } from "@/pages/about/StatsRow";
import { InfoCardGrid } from "@/pages/about/InfoCardGrid";
import { CtaBanner } from "@/pages/about/Banner";
import { aboutHero, aboutStats, aboutValues, aboutCta } from "@/lib/data/about";

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow={aboutHero.eyebrow}
        title={aboutHero.title}
        description={aboutHero.description}
      />

      <StatsRow stats={aboutStats} />

      <InfoCardGrid title="How it's built" cards={aboutValues} />

      <CtaBanner
        title={aboutCta.title}
        description={aboutCta.description}
        actionLabel={aboutCta.actionLabel}
        actionHref={aboutCta.actionHref}
      />
    </>
  );
}
