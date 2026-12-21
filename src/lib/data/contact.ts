import type { ContactChannel } from "@/lib/types";

export const contactHero = {
  title: "Get in touch",
  // Paid plans are a future idea, so "plans, billing" is switched off for now:
  // description:
  //   "Questions about plans, billing, or anything else — send a message and we'll get back to you within a day or two.",
  description:
    "Questions, feedback, or anything else — send a message and we'll get back to you within a day or two.",
};

export const contactChannels: ContactChannel[] = [
  { label: "Email", value: "hello@mindrel.app", href: "mailto:hello@mindrel.app" },
  { label: "Support", value: "support@mindrel.app", href: "mailto:support@mindrel.app" },
];

export const contactSuccessMessage =
  "Thanks — your message has been sent. We'll get back to you within a day or two.";

export const contactErrorMessage = "Please fill in your name, email, and message.";
