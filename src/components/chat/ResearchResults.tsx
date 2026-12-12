"use client";

import { useState } from "react";
import { Check, ChevronDown, Copy, ExternalLink, Search } from "lucide-react";
import type { ResearchData } from "@/lib/types";
import type { ResearchResult } from "@/lib/chat-events";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MarkdownMessage } from "./MarkdownMessage";
import { SiteIcon, getDomain } from "./SourcesList";
import { cn } from "@/lib/utils";

// "2026-06-14T00:00:00.000Z" -> "Jun 2026"
function formatDate(iso: string | null) {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

function ResultRow({
  result,
  defaultOpen,
  onFindSimilar,
}: {
  result: ResearchResult;
  defaultOpen: boolean;
  onFindSimilar?: (url: string) => void;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const [copied, setCopied] = useState(false);
  const date = formatDate(result.publishedDate);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(result.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard can be blocked (for example on http), so just do nothing
    }
  };

  return (
    <div className="border-border border-b last:border-b-0">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="hover:bg-muted/60 flex w-full items-start gap-3 px-3.5 py-3 text-left"
      >
        <span className="mt-0.5">
          <SiteIcon url={result.url} size={24} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm leading-snug font-medium">{result.title}</span>
          <span className="text-muted-foreground mt-0.5 flex flex-wrap gap-x-2 text-xs">
            <span>{getDomain(result.url)}</span>
            {date && <span>· {date}</span>}
          </span>
        </span>
        <ChevronDown
          className={cn(
            "text-muted-foreground mt-1 size-4 shrink-0 transition-transform",
            open && "rotate-180",
          )}
        />
      </button>

      {open && (
        <div className="px-3.5 pb-3.5 pl-13 text-sm">
          {result.author && <p className="text-muted-foreground mb-2 text-xs">{result.author}</p>}
          {result.highlights.length > 0 ? (
            <MarkdownMessage text={result.highlights.join("\n\n")} />
          ) : (
            <p className="text-muted-foreground text-xs">Exa returned no text for this page.</p>
          )}
          <div className="mt-3 flex flex-wrap gap-1.5">
            <Button size="xs" variant="outline" asChild>
              <a href={result.url} target="_blank" rel="noreferrer">
                <ExternalLink />
                Open
              </a>
            </Button>
            <Button size="xs" variant="outline" onClick={() => onFindSimilar?.(result.url)}>
              <Search />
              Find similar
            </Button>
            <Button size="xs" variant="outline" onClick={copyLink}>
              {copied ? <Check /> : <Copy />}
              {copied ? "Copied!" : "Copy link"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

// /research answer: one dropdown per Exa result. Nothing here was written by an AI model.
export function ResearchResults({
  data,
  onFindSimilar,
}: {
  data: ResearchData;
  onFindSimilar?: (url: string) => void;
}) {
  const { results } = data;

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="text-muted-foreground flex flex-wrap items-center gap-2 text-[13px]">
        <Search className="size-3.5 shrink-0" />
        <span className="truncate">
          {data.similarTo
            ? `Pages similar to ${getDomain(data.similarTo)}`
            : `Searched Exa for “${data.query}”`}
        </span>
        <Badge variant="outline" className="bg-background">
          {results.length} {results.length === 1 ? "result" : "results"} ·{" "}
          {(data.ms / 1000).toFixed(1)}s
          {/* {data.cost !== null && ` · $${data.cost.toFixed(3)}`} */}
        </Badge>
        {/* <Badge variant="outline" className="bg-background">
          No AI used
        </Badge> */}
      </div>

      {results.length === 0 ? (
        <p className="text-muted-foreground text-sm">Nothing found. Try different words.</p>
      ) : (
        <div className="border-border overflow-hidden rounded-xl border">
          {results.map((r, i) => (
            <ResultRow key={r.id} result={r} defaultOpen={i === 0} onFindSimilar={onFindSimilar} />
          ))}
        </div>
      )}
    </div>
  );
}
