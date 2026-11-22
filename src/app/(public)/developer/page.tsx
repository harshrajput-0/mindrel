import { DeveloperHero } from "@/components/developer/DeveloperHero";
import { ProseSection } from "@/components/developer/ProseSection";
import { InfoCardGrid } from "@/components/about/InfoCardGrid";
import { CtaBanner } from "@/components/about/Banner";
import {
  developerHero,
  developerWhy,
  developerStack,
  developerCta,
} from "@/lib/data/developer";

export default function DeveloperPage() {
  return (
    <>
      <DeveloperHero
        eyebrow={developerHero.eyebrow}
        title={developerHero.title}
        description={developerHero.description}
      />

      <ProseSection title={developerWhy.title} paragraphs={developerWhy.paragraphs} />

      <InfoCardGrid title="How it's put together" cards={developerStack} />

      <CtaBanner
        description={developerCta.description}
        actionLabel={developerCta.actionLabel}
        actionHref={developerCta.actionHref}
      />
    </>
  );
}
