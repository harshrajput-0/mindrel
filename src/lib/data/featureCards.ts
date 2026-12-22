import type { ChatMessage } from "@/lib/types";
import type { SourceLink } from "@/lib/chat";

// Copy and example content for the three stacked feature cards on the landing page.
// The example conversations are made up, and each card says so.

export interface FeatureCardCopy {
  id: string;
  step: string;
  title: string;
  description: string;
  points: string[];
  actionLabel: string;
  actionHref: string;
}

export const featureCardsHead = {
  eyebrow: "In the chat",
  title: "Ask, talk, or look things up",
  description:
    "Three ways to get an answer, all from the same chat box. Switch between them as you go.",
};

export const featureCards: FeatureCardCopy[] = [
  {
    id: "search",
    step: "01 — Chat, with web search",
    title: "Answers that can look things up",
    description:
      "Ask normally. When an answer needs fresh information, Mindrel searches the web, shows what it searched for, and lists the pages it used under the reply.",
    points: [
      "You see the search while it happens",
      "Sources are listed under the answer, with each site's name",
      "Paste a link and it reads that page",
      "Pick which model answers, per chat",
    ],
    actionLabel: "Start a chat",
    actionHref: "/register",
  },
  {
    id: "voice",
    step: "02 — Voice conversation",
    title: "Talk to it. It talks back.",
    description:
      "Start a live voice session and the shape on screen moves with the conversation: listening, thinking, then speaking. Mute or end it any time, and your words are kept in the chat.",
    points: [
      "Choose the shape: orb, rings, blob or dots",
      "Dictate into any text box with the mic",
      "Have any reply read aloud",
      "Built on Gemini's live voice models, with backups",
    ],
    actionLabel: "Try voice mode",
    actionHref: "/register",
  },
  {
    id: "research",
    step: "03 — /research",
    title: "Search results, not a summary",
    description:
      "Type `/research` and a question. Mindrel searches with Exa and shows you the results themselves, so you read the pages and decide, instead of trusting a summary.",
    points: [
      "Each result shows its site, date and highlights",
      "Open the page, copy its link, or find similar pages",
      "Nothing is written by an AI model",
    ],
    actionLabel: "See how it works",
    actionHref: "/docs#research",
  },
];

// ---- Card 1: chat with search ----
export const searchDemo = {
  question: "What are the trade-offs of React Server Components?",
  query: "React Server Components trade-offs",
  answer: `Server Components move work to the server, which brings **real gains and real costs**.

- **Smaller bundles.** Their code never ships to the browser.
- **Closer to your data.** They can read a database directly, with no extra API call.
- **Less interactivity.** They can't hold state or handle clicks, so you split those parts into client components.
- **A new mental model.** Knowing where each component runs takes some practice.`,
  sources: [
    {
      title: "Server Components – React",
      url: "https://react.dev/reference/rsc/server-components",
    },
    {
      title: "Rendering: Server Components | Next.js",
      url: "https://nextjs.org/docs/app/building-your-application/rendering/server-components",
    },
    {
      title: "Understanding React Server Components",
      url: "https://vercel.com/blog/understanding-react-server-components",
    },
  ] satisfies SourceLink[],
};

export const searchUser = (content: string): ChatMessage => ({
  id: "su",
  role: "user",
  content,
  createdAt: 0,
});

// ---- Card 2: voice ----
export const voiceRounds = [
  {
    kind: "orb",
    said: "Find me a quiet coffee shop near the station",
    reply: "Two good options are a five-minute walk away.",
  },
  {
    kind: "rings",
    said: "What's a good gift for a friend who loves hiking?",
    reply: "A light rain shell is hard to go wrong with.",
  },
  {
    kind: "blob",
    said: "Remind me how to boil an egg",
    reply: "Six minutes in boiling water gives a soft yolk.",
  },
  {
    kind: "dots",
    said: "Explain what an API is in one line",
    reply: "It's a menu that lets one program ask another for something.",
  },
] as const;

// ---- Card 3: /research ----
export const researchDemo = {
  query: "react server components",
  results: [
    {
      id: "r1",
      title: "Server Components",
      url: "https://react.dev/reference/rsc/server-components",
      publishedDate: "2026-03-12T00:00:00.000Z",
      author: null,
      highlights: [
        "The reference page for components that render ahead of time on the server, before the client bundle is built.",
      ],
    },
    {
      id: "r2",
      title: "Rendering: Server Components",
      url: "https://nextjs.org/docs/app/building-your-application/rendering/server-components",
      publishedDate: "2026-02-04T00:00:00.000Z",
      author: null,
      highlights: ["How to render and cache parts of the interface on the server."],
    },
    {
      id: "r3",
      title: "Understanding React Server Components",
      url: "https://vercel.com/blog/understanding-react-server-components",
      publishedDate: "2025-11-20T00:00:00.000Z",
      author: null,
      highlights: ["A walkthrough of how the server and client parts fit together."],
    },
  ],
};
