import type { DeveloperProfile, InfoCard } from "@/lib/types";

export const developerHero = {
  eyebrow: "The developer",
  title: "Hi, I'm Harsh — I build this alone",
  description:
    'Full-stack developer based in Lucknow, India, working mostly across the MERN stack and Next.js. Online I go by "Inquisitive Mind." I build independently rather than as part of a team, and this assistant is one of the ongoing projects that comes out of that.',
};

export const developerProfile: DeveloperProfile = {
  initial: "H",
  name: "Harsh",
  role: "Full-stack developer",
  chips: ["Lucknow, India", "Inquisitive Mind", "MERN & Next.js"],
  links: [
    { label: "GitHub", href: "https://github.com/harshrajput-0" },
    { label: "LinkedIn", href: "https://linkedin.com/in/harshrajput0426" },
    { label: "Portfolio", href: "https://harshrajput-0.vercel.app" },
  ],
};

export const developerWhy = {
  title: "Why this exists",
  paragraphs: [
    "I built this entire platform myself — every function it performs, from the chat and file handling to the assistant logic underneath — running end to end on free-tier services. There's no team and no company behind it, just one person shipping in spare time.",
    "I started it to really understand how a full AI product works under the hood, and I keep building it because I want it to be genuinely useful to the people who use it — not a resume line.",
  ],
};

export const developerStack: InfoCard[] = [
  {
    title: "MERN & Next.js",
    body: "The stack I work in day to day — React and Next.js on the front end, Node and MongoDB underneath.",
  },
  {
    title: "Free-tier infrastructure",
    body: "No funding or budget behind this — hosting and APIs all run on free plans, by design.",
  },
  {
    title: "One person, end to end",
    body: "Design, code, and support are all the same person — so replies come from whoever can actually act on them.",
  },
];

export const developerCta = {
  description: "Questions, feedback, or just want to say hi?",
  actionLabel: "Get in touch",
  actionHref: "/contact",
};
