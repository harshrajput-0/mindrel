import { Hammer, Search, Mic, FileText } from "lucide-react";
import type { Feature, FaqItem, Action } from "@/lib/types";

// Text in `backticks` is shown as a code chip (see components/public/InlineCode.tsx).

export const landingHero = {
  eyebrow: "Chat, build, research or talk — same thread",
  title: "One assistant that can actually build the thing, not just describe it",
  description:
    "Talk normally, or type `/build` and it writes a real React, Next.js or Express app in front of you — with a file-by-file plan, a live preview for React and Next.js, and code you can download.",
  actions: [
    { label: "Get started free", href: "/register", variant: "primary" },
    { label: "See how it builds", href: "/#how-it-works", variant: "outline" },
  ] satisfies Action[],
  note: "Completely free · No credit card required",
};

// "Chat and coding models, picked per task": the chips are built from lib/models/catalog.ts.
export const landingModelsLabel = "Chat and coding models, picked per task";

export const landingFeaturesHead = {
  eyebrow: "What you can actually do here",
  title: "Four things, one prompt box",
  description:
    "Everything below runs in the same chat thread — switch between them with a slash command, no separate tool to open.",
};

export const landingFeatures: Feature[] = [
  {
    title: "Build an app — `/build`",
    body: "Generates a React, Next.js or Express app file by file, with a live checklist and a downloadable zip. Websites and React apps preview instantly in your browser, and a “Go live” sandbox runs React or Next.js builds for real.",
    icon: Hammer,
  },
  {
    title: "Research the web — `/research`",
    body: "Runs real web search (powered by Exa) and hands back cited sources with site icons and dates, not just a summary with no trail back to the source.",
    icon: Search,
  },
  {
    title: "Talk it through, out loud",
    body: "A live voice conversation with a responsive indicator, plus dictation anywhere you'd normally type — see the words land as you speak.",
    icon: Mic,
  },
  {
    title: "Files & models, matched to the job",
    body: "Attach images, audio, video, PDFs or Office docs; pick one model for chat and a different one for coding, from providers like Gemini, Groq and OpenRouter.",
    icon: FileText,
  },
];

export const landingFaqHead = {
  eyebrow: "Questions",
  title: "Frequently asked questions",
};

// Short preview shown on the landing page, linking out to the full FAQ.
export const landingFaqPreview: FaqItem[] = [
  {
    id: "free",
    question: "Is it really free?",
    answer:
      "Yes — Mindrel is completely free to use. It runs on free-tier services, so you may notice occasional slowdowns at busy times.",
  },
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
  // Paid plans are a future idea, so these two answers are switched off for now:
  // {
  //   id: "free-plan",
  //   question: "Is there a free plan?",
  //   answer:
  //     "Yes — the Free plan covers everyday chat with standard response speed and a daily message limit. Upgrade any time for more.",
  // },
  // {
  //   id: "cancel",
  //   question: "Can I cancel anytime?",
  //   answer:
  //     "Yes, you can downgrade or cancel your plan at any time from Account settings — no long-term commitment.",
  // },
  {
    id: "who-built",
    question: "Who builds it?",
    answer: "One developer, working alone. The About and Developer pages have the story.",
  },
];

export const landingCta = {
  title: "Start a chat. See where it takes you.",
  description: "Completely free. Build, research and talk from the same thread.",
  actionLabel: "Get started free",
  actionHref: "/register",
  secondaryLabel: "Read the FAQ",
  secondaryHref: "/faq",
};
