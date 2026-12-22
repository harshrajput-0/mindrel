import type { Stat, InfoCard } from "@/lib/types";

export const aboutHero = {
  eyebrow: "About",
  title: "Built solo — to learn, and to help",
  description:
    "I'm a solo developer, and I built this entire AI platform myself — every function it performs, from chat and file handling to the assistant logic underneath, running end to end on free-tier services. I started it to learn how a real AI product actually works, and I keep building it because I want it to genuinely help the people who use it.",
};

export const aboutStats: Stat[] = [
  { value: "1", label: "Developer building and running it" },
  { value: "$0", label: "Infrastructure budget — free tiers only" },
  { value: "Solo", label: "Side project, built to learn" },
];

export const aboutValues: InfoCard[] = [
  {
    title: "Free services, real limits",
    body: "Everything runs on free-tier hosting and APIs, so it's genuinely free to use — but that also means occasional slowdowns at busy times.",
  },
  {
    title: "Learning in public",
    body: "I built every part of this myself to really understand how an AI product works end to end — the chat, the file handling, the logic underneath all of it.",
  },
  {
    title: "Built to help, not just to ship",
    body: "The goal isn't a resume line. If it's useful to even a few people, that's the whole point of putting it out there.",
  },
];

export const aboutCta = {
  title: "Want to try it?",
  description: "It's free to use — jump in and start a conversation, no setup required.",
  actionLabel: "Open the app",
  actionHref: "/chat",
};
