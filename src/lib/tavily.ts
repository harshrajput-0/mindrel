// Talks to Tavily, a search API made for AI apps.
// Docs: https://docs.tavily.com  (needs TAVILY_API_KEY in .env.local)

export interface WebResult {
  title: string;
  url: string;
  content: string; // a short, clean summary of the page
}

export async function searchWeb(query: string, signal?: AbortSignal): Promise<WebResult[]> {
  const res = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.TAVILY_API_KEY}`,
    },
    body: JSON.stringify({ query, max_results: 5, search_depth: "basic" }),
    signal,
  });
  if (!res.ok) throw new Error(`Tavily error ${res.status}`);

  const data = await res.json();
  return (data.results ?? []).map((r: WebResult) => ({
    title: r.title,
    url: r.url,
    content: r.content,
  }));
}

// Turns the results into text the model can read
export function resultsToPrompt(results: WebResult[]): string {
  if (results.length === 0) {
    return "\n\nA web search found nothing. Say that you could not find anything online.";
  }
  const list = results
    .map((r, i) => `[${i + 1}] ${r.title}\n${r.url}\n${r.content}`)
    .join("\n\n");
  return (
    "\n\nYou searched the web. Use these results to answer, and mention the source " +
    "number like [1] when you use one. If the results do not answer the question, say so.\n\n" +
    list
  );
}

// Reads the full text of pages the user pasted (Tavily "extract")
export async function extractPages(urls: string[], signal?: AbortSignal): Promise<WebResult[]> {
  const res = await fetch("https://api.tavily.com/extract", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.TAVILY_API_KEY}`,
    },
    body: JSON.stringify({ urls, format: "markdown" }),
    signal,
  });
  if (!res.ok) throw new Error(`Tavily error ${res.status}`);

  const data = await res.json();
  return (data.results ?? []).map((r: { url: string; raw_content: string }) => ({
    title: r.url.replace(/^https?:\/\//, ""),
    url: r.url,
    content: (r.raw_content ?? "").slice(0, 8000), // keep the prompt small
  }));
}

// Turns the pages into text the model can read
export function pagesToPrompt(pages: WebResult[]): string {
  if (pages.length === 0) {
    return "\n\nThe user pasted a link but the page could not be read. Say that you could not open it.";
  }
  const list = pages.map((p, i) => `[${i + 1}] ${p.url}\n${p.content}`).join("\n\n");
  return (
    "\n\nThe user pasted link(s). Here is the page content. Answer using it, " +
    "and say so if the page does not contain what they asked.\n\n" +
    list
  );
}
