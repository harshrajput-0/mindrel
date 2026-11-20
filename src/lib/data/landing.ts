import { Zap, FileStack, Brain } from "lucide-react";
import type { Feature, FaqItem, Action } from "@/lib/types";

export const landingHero = {
  title: "A thinking partner for whatever you're working on",
  description:
    "Ask questions, draft documents, debug code, or just talk things through — one assistant that adapts to the task in front of you.",
  actions: [
    { label: "Get started free", href: "/app", variant: "primary" },
    { label: "Learn more", href: "/about", variant: "outline" },
  ] satisfies Action[],
};

export const landingFeatures: Feature[] = [
  {
    title: "Fast answers",
    body: "Get clear, direct responses without digging through menus or docs.",
    icon: Zap,
  },
  {
    title: "Works with your files",
    body: "Share documents, spreadsheets, or code and pick up right where you left off.",
    icon: FileStack,
  },
  {
    title: "Remembers context",
    body: "Keeps track of the conversation so you don't have to repeat yourself.",
    icon: Brain,
  },
];

// Short preview shown on the landing page, linking out to the full FAQ.
export const landingFaqPreview: FaqItem[] = [
  {
    id: "free-plan",
    question: "Is there a free plan?",
    answer:
      "Yes — the Free plan covers everyday chat with standard response speed and a daily message limit. Upgrade any time for more.",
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
  {
    id: "cancel",
    question: "Can I cancel anytime?",
    answer:
      "Yes, you can downgrade or cancel your plan at any time from Account settings — no long-term commitment.",
  },
];
