import { PageHero } from "@/components/landing/Hero";
import { FaqCtaCard } from "@/components/faq/FaqCtaCard";
import { FaqAccordion } from "@/components/landing/FaqAccordion";
import { faqHero, faqItems, faqCta } from "@/lib/data/faq";

export default function FaqPage() {
  return (
    <>
      <PageHero eyebrow={faqHero.eyebrow} title={faqHero.title} description={faqHero.description} />

      <section className="mx-auto max-w-2xl px-6 pb-20">
        <FaqAccordion items={faqItems} defaultOpenId="free-plan" />

        <FaqCtaCard
          title={faqCta.title}
          description={faqCta.description}
          actionLabel={faqCta.actionLabel}
          actionHref={faqCta.actionHref}
        />
      </section>
    </>
  );
}
