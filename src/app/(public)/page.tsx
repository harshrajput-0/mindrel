import type { Metadata } from "next";
import { PageHero } from "@/components/landing/Hero";
import { HeroPreview } from "@/components/landing/HeroPreview";
import { FeatureGrid } from "@/components/landing/FeatureGrid";
import { FeatureCards } from "@/components/landing/FeatureCards";
import { FaqAccordion } from "@/components/landing/FaqAccordion";
import { CtaBanner } from "@/components/about/Banner";
import { Wrap } from "@/components/public/Wrap";
import {
  landingHero,
  landingFeaturesHead,
  landingFeatures,
  landingFaqHead,
  landingFaqPreview,
  landingCta,
} from "@/lib/data";
import { siteUrl } from "@/lib/site";

// Structured data: tells search engines what Mindrel is
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Mindrel",
  url: siteUrl,
  description:
    "A free AI assistant that chats, researches the web, talks with you out loud and builds real apps.",
  applicationCategory: "DeveloperApplication",
  operatingSystem: "Web",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
};

export const metadata: Metadata = {
  title: { absolute: "Mindrel · Chat, build, research and talk" },
  description:
    "A free AI assistant that chats, researches the web, talks with you out loud and builds real apps.",
  alternates: { canonical: "/" },
};

export default function LandingPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <PageHero
        size="lg"
        eyebrow={landingHero.eyebrow}
        title={landingHero.title}
        description={landingHero.description}
        actions={landingHero.actions}
        note={landingHero.note}
      />

      <HeroPreview />

      <FeatureGrid
        eyebrow={landingFeaturesHead.eyebrow}
        title={landingFeaturesHead.title}
        description={landingFeaturesHead.description}
        features={landingFeatures}
      />

      <FeatureCards />

      <section className="pt-28 lg:pt-36">
        <Wrap>
          <div className="grid items-start gap-10 lg:grid-cols-[5fr_7fr] lg:gap-20">
            <div>
              <p className="text-signal mb-3.5 text-[13px] font-semibold tracking-[0.08em] uppercase">
                {landingFaqHead.eyebrow}
              </p>
              <h2 className="font-heading text-[clamp(1.75rem,2.6vw,2.5rem)] font-semibold">
                {landingFaqHead.title}
              </h2>
            </div>
            <FaqAccordion items={landingFaqPreview} defaultOpenId="free" seeAllHref="/faq" />
          </div>
        </Wrap>
      </section>

      <CtaBanner
        title={landingCta.title}
        description={landingCta.description}
        actionLabel={landingCta.actionLabel}
        actionHref={landingCta.actionHref}
        secondaryLabel={landingCta.secondaryLabel}
        secondaryHref={landingCta.secondaryHref}
      />
    </>
  );
}
