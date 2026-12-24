import type { Metadata } from "next";
import { DeveloperHero } from "@/components/developer/DeveloperHero";
import { ProseSection } from "@/components/developer/ProseSection";
import { InfoCardGrid } from "@/components/about/InfoCardGrid";
import { CtaBanner } from "@/components/about/Banner";
import {
  developerHero,
  developerProfile,
  developerWhy,
  developerStack,
  developerCta,
} from "@/lib/data";

export const metadata: Metadata = {
  title: "Developer",
  description: "Meet Harsh, the developer who builds Mindrel.",
  alternates: { canonical: "/developer" },
};

export default function DeveloperPage() {
  return (
    <>
      <DeveloperHero
        eyebrow={developerHero.eyebrow}
        title={developerHero.title}
        description={developerHero.description}
        profile={developerProfile}
      />

      <ProseSection
        eyebrow="The why"
        title={developerWhy.title}
        paragraphs={developerWhy.paragraphs}
      />

      <InfoCardGrid eyebrow="The how" title="How it's put together" cards={developerStack} />

      <CtaBanner
        title="Say hello"
        description={developerCta.description}
        actionLabel={developerCta.actionLabel}
        actionHref={developerCta.actionHref}
      />
    </>
  );
}
