import type { Metadata } from "next";
import { PageHero } from "@/components/landing/Hero";
import { StatsRow } from "@/components/about/StatsRow";
import { InfoCardGrid } from "@/components/about/InfoCardGrid";
import { CtaBanner } from "@/components/about/Banner";
import { aboutHero, aboutStats, aboutValues, aboutCta } from "@/lib/data";

export const metadata: Metadata = {
  title: "About",
  description: "Why Mindrel was built, and how it runs on free-tier services.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow={aboutHero.eyebrow}
        title={aboutHero.title}
        description={aboutHero.description}
      />

      <StatsRow stats={aboutStats} />

      <InfoCardGrid eyebrow="Principles" title="How it's built" cards={aboutValues} />

      <CtaBanner
        title={aboutCta.title}
        description={aboutCta.description}
        actionLabel={aboutCta.actionLabel}
        actionHref={aboutCta.actionHref}
      />
    </>
  );
}
