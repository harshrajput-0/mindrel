import { PageHero } from "@/pages/landing/Hero";
import { ContactInfo } from "@/pages/contact/ContactInfo";
import { ContactForm } from "@/pages/contact/ContactForm";
import { contactHero, contactChannels } from "@/lib/data/contact";

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title={contactHero.title}
        description={contactHero.description}
      />

      <section className="flex justify-center px-6 pb-20">
        <div className="flex w-full max-w-4xl flex-wrap gap-14">
          <ContactInfo channels={contactChannels} />

          {/*
            Pass a real submit handler here to send the message to your API,
            e.g. onSubmit={(values) => fetch("/api/contact", { method: "POST", body: JSON.stringify(values) })}
          */}
          <ContactForm />
        </div>
      </section>
    </>
  );
}