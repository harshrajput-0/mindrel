import type { FaqItem } from "@/lib/types";

export const faqHero = {
  eyebrow: "FAQ",
  title: "Frequently asked questions",
  description:
    "Everything about using Mindrel, how it's built, and what to expect from a free, solo-run project.",
};

export const faqItems: FaqItem[] = [
  {
    id: "free",
    question: "Is it really free?",
    answer:
      "Yes — Mindrel is completely free to use. It runs on free-tier services, so you may notice occasional slowdowns at busy times.",
  },
  // Paid plans are a future idea, so this answer is switched off for now:
  // {
  //   id: "free-plan",
  //   question: "Is there a free plan?",
  //   answer:
  //     "Yes — the Free plan covers everyday chat with standard response speed and a daily message limit. Upgrade any time for more.",
  // },
  {
    id: "own-files",
    question: "Can I use my own files and data?",
    answer:
      "You can attach files directly in a conversation, and the assistant will reference them for that chat.",
  },
  {
    id: "privacy",
    question: "Is my data kept private?",
    answer:
      "Conversations are private to your account unless you explicitly share a chat using a share link.",
  },
  // Paid plans are a future idea, so this answer is switched off for now:
  // {
  //   id: "cancel",
  //   question: "Can I cancel anytime?",
  //   answer:
  //     "Yes, you can downgrade or cancel your plan at any time from Account settings — no long-term commitment.",
  // },
  {
    id: "free-tier-why",
    question: "Why does it run on free-tier services?",
    answer:
      "This is a solo-built project with no funding behind it, so it runs entirely on free hosting and free API tiers. That keeps it free for you to use, but it also means occasional slowdowns at busy times.",
  },
  {
    id: "who-built",
    question: "Who built this?",
    answer:
      "One developer, working alone — no team, no company behind it. See the Developer page for the full story.",
  },
  {
    id: "more-features",
    question: "Will there be more features?",
    answer:
      "Yes — it's actively being developed. New features ship as time allows, since it's a side project built around learning.",
  },
  {
    id: "report-bug",
    question: "How do I report a bug or give feedback?",
    answer:
      "Use the Contact page. Feedback goes directly to the person building it, not a support queue.",
  },
];

export const faqCta = {
  title: "Still have a question?",
  description: "It's a one-person project — questions go straight to me.",
  actionLabel: "Contact",
  actionHref: "/contact",
};
