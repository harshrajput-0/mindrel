export type ProjectKind = "static" | "react" | "next" | "express";

// Check if project kind is allowed
export function isProjectKind(value: unknown): value is ProjectKind {
  return value === "static" || value === "react" || value === "next" || value === "express";
}

export const KIND_LABELS: Record<ProjectKind, string> = {
  static: "Website",
  react: "React app",
  next: "Next.js app",
  express: "Express backend",
};

const NEXT_WORDS = /\bnext\.?js\b|\bfull[\s-]?stack\b|\bapi routes?\b|\bserver actions?\b/i;

const EXPRESS_WORDS =
  /\bexpress\.?js\b|\bexpress (?:server|api|app|backend)\b|\bbackend\b|\brest(?:ful)? api\b|\bapi server\b/i;

const REACT_WORDS = /\breact\b(?!\s+native)/i;

// Look for stack words in this order: Nextjs > Backend > React > Static
export function detectKind(prompt: string): ProjectKind | null {
  if (NEXT_WORDS.test(prompt)) return "next";
  if (EXPRESS_WORDS.test(prompt)) return "express";
  if (REACT_WORDS.test(prompt)) return "react";
  return null;
}
