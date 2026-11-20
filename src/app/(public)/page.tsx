import { PageHero } from "@/pages/landing/Hero";
import { FeatureGrid } from "@/pages/landing/FeatureGrid";
import { FaqAccordion } from "@/pages/landing/FaqAccordion";
// import { FaqAccordion } from "@/components/faq-accordion";
import { landingFeatures, landingHero, landingFaqPreview } from "@/lib/data/landing";

export default function LandingPage() {
  return (
    <>
      <PageHero
        size="lg"
        title={landingHero.title}
        description={landingHero.description}
        actions={landingHero.actions}
      />

      <FeatureGrid features={landingFeatures} />

      {/* <FeatureGrid features={landingFeatures} /> */}

      <section className="mx-auto max-w-2xl px-6 py-16">
        <h2 className="mb-2.5 text-center text-2xl font-semibold tracking-tight">
          Frequently asked questions
        </h2>
        <div className="mt-8">
          <FaqAccordion items={landingFaqPreview} defaultOpenId="free-plan" seeAllHref="/faq" />
        </div>
      </section>
    </>
  );
}
