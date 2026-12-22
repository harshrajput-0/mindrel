import { THEMES } from "@/themes";
import { FONTS } from "@/themes/fonts";
// Copy for the /docs page. Text in **double stars** is bold, `backticks` become a code chip,
// and [[models|label]] links to another docs page or a section of the guide.
// The model tables are NOT written here: they are built from lib/models so they never go out of date.

import type { ModelId } from "@/lib/models";

export type DocsPageId = "guide" | "routers" | "models";

/** The sidebar. Numbers (1, 1.1, 2.3 ...) come from the order here, so reordering renumbers everything. */
export const docsNav: {
  id: DocsPageId;
  label: string;
  sections: { id: string; label: string }[];
}[] = [
  {
    id: "guide",
    label: "Guide",
    sections: [
      { id: "start", label: "Start" },
      { id: "chat", label: "Chat" },
      { id: "commands", label: "Slash commands" },
      { id: "voice-files-models", label: "Voice, files & models" },
      { id: "settings", label: "Settings" },
      { id: "limits", label: "Limits & privacy" },
    ],
  },
  {
    id: "routers",
    label: "Router",
    sections: [
      { id: "chat-router", label: "Chat router" },
      { id: "model-fallback", label: "Model fallback" },
      { id: "trpc", label: "tRPC" },
      { id: "api-routes", label: "API routes" },
    ],
  },
  {
    id: "models",
    label: "Models",
    sections: [
      { id: "conversation", label: "Conversation" },
      { id: "voice-models", label: "Voice" },
      { id: "live-call", label: "Live call" },
    ],
  },
];

/** Old links that still work: #speech was the Speech & conversation page, now Models. */
export const legacyDocsIds: Record<string, string> = { speech: "models" };

/** "1" for a page, "1.3" for a section of it. Empty for ids that are not in the sidebar. */
export function docsNumber(id: string): string {
  for (const [pi, page] of docsNav.entries()) {
    if (page.id === id) return String(pi + 1);
    const si = page.sections.findIndex((x) => x.id === id);
    if (si !== -1) return `${pi + 1}.${si + 1}`;
  }
  return "";
}

export type GuideDemo = "start" | "reply" | "build" | "research" | "voice" | "files" | "settings";

/** One list of steps or points, with the picture that goes beside it */
export interface GuideBlock {
  /** Set when the block has its own heading and link target (#build) */
  id?: string;
  title?: string;
  lead: string;
  /** "steps" are numbered, "points" are bullets */
  list: "steps" | "points";
  items: string[];
  demo?: GuideDemo;
}

export interface GuideSection {
  id: string;
  title: string;
  /** Intro above the blocks, for sections that hold more than one */
  lead?: string;
  blocks: GuideBlock[];
}

export const guideHead = {
  eyebrow: "Section 1",
  title: "Guide",
  lead: "What each part of the app does and where its limits are. For the technical side, see [[routers|Router]] and [[models|Models]].",
};

export const guideSections: GuideSection[] = [
  {
    id: "start",
    title: "Start a conversation",
    blocks: [
      {
        lead: "Mindrel is completely free. Open the chat and type. There is nothing to install or configure.",
        list: "steps",
        items: [
          "**Sign up or log in.** Use **Get Started** in the header. Chats you started as a guest move to your account when you sign in.",
          "**Open the chat.** Write a message like you would to anyone. A plain message gets a normal reply.",
          "**Switch what it does with a slash command.** Start a message with `/build` or `/research` and the same thread builds an app or searches the web.",
        ],
        demo: "start",
      },
    ],
  },
  {
    id: "chat",
    title: "Reading a reply",
    blocks: [
      {
        lead: "Every answer carries a little context so you can see where it came from.",
        list: "points",
        items: [
          "**Which model answered.** You can choose a model, and each reply shows the one that wrote it.",
          "**Its thinking.** When a model thinks before it replies, that thinking is shown along with how long it took.",
          "**Sources.** If an answer is based on web pages, they are listed under it. Answers can come from a web search or from a link you share.",
          "**Stop.** You can stop a reply while it is being written.",
        ],
        demo: "reply",
      },
    ],
  },
  {
    id: "commands",
    title: "Slash commands",
    lead: "Start a message with a slash command and the same thread does something different. Type `/` in the box to see them.",
    blocks: [
      {
        id: "build",
        title: "Build an app: `/build`",
        lead: "Type `/build` followed by what you want. Mindrel writes a plan, then the files one by one, and you watch a checklist fill in.",
        list: "points",
        items: [
          "**What it can make.** A website, a React app, a Next.js app or an Express backend.",
          "**Preview.** Websites, React and Next.js apps preview in your browser. For Next.js this quick preview covers pages and client features only. Switch between the **Preview** and **Code** tabs at any time.",
          "**Go live.** With **Go live** on, a finished Next.js build starts in a real sandbox with its own URL. For React apps, choose **Build as real project**.",
          "**Express backends.** An Express build is not run inside Mindrel. Download the .zip, then follow the steps shown with it: `npm install`, `npm start`, then open `http://localhost:PORT`.",
          "**Run it yourself.** Download the files as a .zip. The exact install and start steps for what was generated are shown with it.",
          "**Stopped early?** If a build stops before it finishes, the files so far are saved and the build can be continued.",
        ],
        demo: "build",
      },
      {
        id: "research",
        title: "Research the web: `/research`",
        lead: "Type `/research` and your question. Mindrel runs a live web search (powered by Exa) and gives you the results themselves, not a summary with no trail back to the source.",
        list: "points",
        items: [
          "**Each result** lists its site, its publish date and a link back.",
          "**Copyable.** The list is there to open or copy, not only cited inline.",
          "**Live.** Results come from the web at the time you ask.",
        ],
        demo: "research",
      },
    ],
  },
  {
    id: "voice-files-models",
    title: "Voice, files & models",
    lead: "Talk instead of typing, attach what you are working with, and pick the model that suits the job.",
    blocks: [
      {
        id: "voice",
        title: "Voice & dictation",
        lead: "Talk to it out loud, or just dictate into the box you would normally type in.",
        list: "points",
        items: [
          "**Live voice.** Start a voice session and the indicator moves through **Listening**, **Thinking** and **Speaking**.",
          "**Dictation.** Use the mic in the chat box and watch the words land as you speak.",
          "**Voice messages.** A message you record with the mic button is kept in the chat, so you can play it back. See [[voice-models|Voice]] for which models handle it.",
        ],
        demo: "voice",
      },
      {
        id: "files",
        title: "Files & models",
        lead: "Attach what you are working with, and pick the model that suits the job.",
        list: "points",
        items: [
          "**Attach files.** Images, audio, video, PDFs, Office documents, and text or code files, up to 5 per message and 10 MB each. Media and Office files need a Gemini model that supports them. Each shows whether it is uploading, ready or failed.",
          "**Per conversation.** Attached files are used for that chat.",
          "**Two models.** Pick one model for chat and a different one for coding, from providers like Gemini, Groq and OpenRouter. See [[conversation|Conversation]] for the full list.",
        ],
        demo: "files",
      },
    ],
  },
  {
    id: "settings",
    title: "Settings",
    lead: "Open the menu under your name and choose **Settings**. It has two tabs: **Account** and **Appearance**.",
    blocks: [
      {
        id: "themes",
        title: "Themes & appearance",
        lead: "Changes apply straight away and are remembered in this browser.",
        list: "points",
        items: [
          "**Mode.** Light or dark. There is also a sun or moon button for switching quickly.",
          `**Color theme.** ${THEMES.length} themes, each with a light and a dark version: ${THEMES.map((t) => t.name).join(", ")}.`,
          `**Font.** ${FONTS.map((f) => f.name).join(", ")}. **Theme default** uses Inter with Space Grotesk headings, except Notebook, which uses Story Script. Code always uses Geist Mono.`,
          "**Accent color.** Sets the colour of the voice indicator.",
          "**Voice.** Choose the voice indicator, how dictation is sent, and the voice and speed for read aloud.",
        ],
        demo: "settings",
      },
      {
        id: "account",
        title: "Account",
        lead: "One scrollable page with three groups.",
        list: "points",
        items: [
          "**General.** Your avatar (PNG or JPG, up to 5MB), your display name, and **Live sandbox**. With it on, a build runs in a sandbox so you can preview it and the AI can fix build errors. It is slower.",
          "**Security.** See how you sign in (email and password, or Google) and set or change your password.",
          "**Account.** See which email you are signed in as, log out, or delete your account.",
        ],
      },
    ],
  },
];

export const guideLimits = {
  id: "limits",
  title: "Limits & privacy",
  lead: "Mindrel runs entirely on free-tier services. That keeps it free, and it sets the limits below.",
  cards: [
    {
      title: "Completely free",
      body: "There are no paid plans. Everything runs on free tiers.",
    },
    {
      title: "Busy times",
      body: "Free-tier hosting and APIs can slow down when many people are using them, and a model can be busy or over its free limit. If one is, pick another model from the menu and try again.",
    },
    {
      title: "Privacy",
      body: "Conversations are private to your account unless you share a chat with a share link.",
    },
    {
      title: "Your files",
      body: "Files you attach are used for that conversation. Google deletes the copy sent to Gemini after 48 hours.",
    },
  ],
};

export const guideDemoCopy = {
  start: [
    "/build|a habit tracker, daily check-ins and a streak counter",
    "/research|why do streaks help people stick to habits?",
  ],
  plan: [
    "App.tsx",
    "HabitCard.tsx",
    "StreakBadge.tsx",
    "useHabits.ts",
    "storage.ts",
    "styles.css",
    "README.md",
  ],
  results: [
    ["Why streaks work: habit formation research", "psychologytoday.com · Mar 2026"],
    ["The 21-day myth, revisited", "bbc.com · Jan 2026"],
    ["Designing for small daily wins", "nngroup.com · Nov 2025"],
  ],
  files: [
    ["PNG", "screenshot.png", "Ready"],
    ["PDF", "report.pdf", "Uploading…"],
    ["MP3", "voice-note.mp3", "Failed"],
    ["TS", "storage.ts", "Ready"],
  ],
  settingsTabs: ["Account", "Appearance"],
};

// ---------- Router page ----------
export const routersCopy = {
  eyebrow: "Section 2",
  title: "Router",
  lead: "Mindrel uses three kinds of routing: one that decides what to do with a message, one that moves to a backup model when a model fails, and the API routers that handle requests.",
  chatTitle: "Chat router",
  chatLead:
    "Decides what a message does. The slash command at the start picks it, so no AI call is needed.",
  chatSteps: [
    ["Build", "A message that starts with `/build` makes or changes an app."],
    ["Research", "A message that starts with `/research` returns web search results."],
    ["Chat", "Every other message gets a normal reply."],
  ],
  fallbackTitle: "Model fallback router",
  fallbackHead: "Try the next model if one fails",
  fallbackBody:
    "Used for voice models, which people don't pick. It tries them in order and moves on after these errors: `429` `500` `502` `503` `504` `404`, quota, rate limit, overloaded, unavailable, not found. Any other error stops right away, because another model would fail the same way. See [[voice-models|Voice]] for the lists.",
  trpcTitle: "tRPC routers",
  trpc: [
    ["chat", "chat list, history, runs, files and sharing"],
    ["testModel", "dev only · calls Groq, OpenRouter or Gemini directly"],
    ["checkModels", "dev only · asks Google if each Gemini model name exists"],
    ["runPrompt", "dev only · sends a test prompt through Inngest"],
    ["invoke, create", "demo procedures"],
  ],
  trpcNote:
    "The three dev-only procedures are blocked in production, so nobody can use up the free quota.",
  routesTitle: "API routes",
  routes: [
    ["/api/chat", "Receives chat messages and streams the reply"],
    ["/api/chat/cancel", "Stops a reply that is still running"],
    ["/api/upload", "Uploads attached files so models can read them"],
    ["/api/transcribe", "Turns an audio file into text"],
    ["/api/voice/token", "Creates the one-time token for a live voice call"],
    ["/api/runs/[runId]/continue", "Continues a build that stopped"],
    ["/api/runs/[runId]/go-live", "Runs a finished Next.js or React build in a sandbox"],
    ["/api/runs/[runId]/zip", "Downloads a build as a zip file"],
    ["/api/settings/live-sandbox", "Sandbox setting for live previews"],
    ["/api/account/avatar", "Uploads a profile picture"],
    ["/api/auth/[...all]", "Login, sign-up and session endpoints"],
    ["/api/owner/claim", "Moves guest chats to your account after you sign in"],
    ["/api/trpc/[trpc]", "Entry point for the tRPC routers above"],
    ["/api/inngest", "Receives background jobs (builds, retries)"],
  ],
};

// ---------- Models page: facts that are not in lib/models ----------
/** Served through a different host than the provider in lib/models */
export const chatModelVia: Partial<Record<ModelId, string>> = {
  "ernie-5.5-flash": "OpenRouter (free)",
  "nemotron-3-ultra": "OpenRouter (free)",
};

export const providerLabel: Record<string, string> = {
  gemini: "Gemini API",
  groq: "Groq",
  openrouter: "OpenRouter",
};

export const modelsCopy = {
  eyebrow: "Section 3",
  title: "Models",
  lead: "Which model handles typing in the chat, and which handle talking, dictating and listening.",
  convTitle: "Conversation",
  voiceTitle: "Voice",
  voiceLead:
    "People don't pick these. Mindrel uses the first model in each list and moves to the next one if it's busy or over its free limit.",
  readAloud:
    "Uses the voice built into your browser (Web Speech API). It is not an AI model, so there is no model name, context window or fallback list.",
  callTitle: "Live call",
  callLead: "How a live voice call connects, step by step.",
  callSteps: [
    [
      "Ask for a token",
      "Your browser calls `/api/voice/token`. Up to 20 requests a minute per address.",
    ],
    [
      "Get a one-time token",
      "Must be used within 1 minute. Your API key never reaches the browser.",
    ],
    [
      "Connect to Gemini",
      "The browser talks to Gemini directly. A call can last up to 30 minutes.",
    ],
  ],
};
