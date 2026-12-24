import type { Metadata } from "next";
import { PageHero } from "@/components/landing/Hero";
import { FaqCtaCard } from "@/components/faq/FaqCtaCard";
import { FaqAccordion } from "@/components/landing/FaqAccordion";
import { Wrap } from "@/components/public/Wrap";
import { faqHero, faqItems, faqCta } from "@/lib/data";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Answers to common questions about using Mindrel.",
  alternates: { canonical: "/faq" },
};

// The FAQ is its own page. How-to material lives in /docs.
export default function FaqPage() {
  return (
    <>
      <PageHero eyebrow={faqHero.eyebrow} title={faqHero.title} description={faqHero.description} />

      <section className="pt-12 lg:pt-20">
        <Wrap>
          <div className="grid items-start gap-10 lg:grid-cols-[5fr_7fr] lg:gap-20">
            <div className="lg:sticky lg:top-28">
              <FaqCtaCard
                title={faqCta.title}
                description={faqCta.description}
                actionLabel={faqCta.actionLabel}
                actionHref={faqCta.actionHref}
              />
            </div>
            <FaqAccordion items={faqItems} defaultOpenId="free" />
          </div>
        </Wrap>
      </section>
    </>
  );
}
