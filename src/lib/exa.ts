// Talks to Exa, a search API for the web. /research uses it with NO AI model:
// the results are shown as Exa returns them.
// Docs: https://docs.exa.ai  (needs EXA_API_KEY in .env.local)

import type { ResearchResult } from "@/lib/chat-events";

const EXA_URL = "https://api.exa.ai";
const NUM_RESULTS = 10;
const HIGHLIGHT_CHARS = 1500; // per result, keeps the page small

export interface ExaResponse {
  results: ResearchResult[];
  cost: number | null; // dollars, as reported by Exa
}

interface ExaRaw {
  id?: string;
  title?: string | null;
  url: string;
  publishedDate?: string | null;
  author?: string | null;
  highlights?: string[];
  text?: string;
}

async function callExa(path: string, body: object, signal?: AbortSignal): Promise<ExaResponse> {
  const key = process.env.EXA_API_KEY;
  if (!key) throw new Error("EXA_API_KEY is missing. Add it to .env.local to use /research.");

  const res = await fetch(`${EXA_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-api-key": key },
    body: JSON.stringify({
      ...body,
      numResults: NUM_RESULTS,
      contents: { highlights: { maxCharacters: HIGHLIGHT_CHARS } },
    }),
    signal,
  });
  if (!res.ok) throw new Error(`Exa error ${res.status}`);

  const data = await res.json();
  const results: ResearchResult[] = ((data.results ?? []) as ExaRaw[]).map((r) => ({
    id: r.id ?? r.url,
    title: r.title?.trim() || r.url,
    url: r.url,
    publishedDate: r.publishedDate ?? null,
    author: r.author ?? null,
    highlights: r.highlights?.length ? r.highlights : r.text ? [r.text.slice(0, 600)] : [],
  }));
  const cost = typeof data.costDollars?.total === "number" ? data.costDollars.total : null;
  return { results, cost };
}

export const searchExa = (query: string, signal?: AbortSignal) =>
  callExa("/search", { query, type: "auto" }, signal);

// "Find similar" on one result
export const findSimilarExa = (url: string, signal?: AbortSignal) =>
  callExa("/findSimilar", { url, excludeSourceDomain: true }, signal);
