import type { Metadata } from "next";
import { PageHero } from "@/components/landing/Hero";
import { ContactInfo } from "@/components/contact/ContactInfo";
import { ContactForm } from "@/components/contact/ContactForm";
import { Wrap } from "@/components/public/Wrap";
import { contactHero, contactChannels } from "@/lib/data";

export const metadata: Metadata = { title: "Contact · Mindrel" };

export default function ContactPage() {
  return (
    <>
      <PageHero eyebrow="Contact" title={contactHero.title} description={contactHero.description} />

      {/* Same 1800px width as every other public page (Wrap) */}
      <section className="pt-16 pb-24 lg:pt-24 lg:pb-32">
        <Wrap>
          <div className="grid items-start gap-12 lg:grid-cols-[5fr_7fr] lg:gap-20">
            <ContactInfo channels={contactChannels} />

            {/*
              Pass a real submit handler here to send the message to your API,
              e.g. onSubmit={(values) => fetch("/api/contact", { method: "POST", body: JSON.stringify(values) })}
            */}
            <ContactForm />
          </div>
        </Wrap>
      </section>
    </>
  );
}
