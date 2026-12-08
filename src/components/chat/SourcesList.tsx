"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { SourceLink } from "@/lib/chat-events";
import { cn } from "@/lib/utils";

// "https://www.medium.com/post" -> "medium.com"
function getDomain(url: string) {
    try {
        return new URL(url).hostname.replace(/^www\./, "");
    } catch {
        return url;
    }
}

// The site's little logo. If it can't load, show the first letter instead.
function SiteIcon({ url, size }: { url: string; size: number }) {
    const [failed, setFailed] = useState(false);
    const domain = getDomain(url);

    if (failed) {
        return (
            <span
                style={{ width: size, height: size }}
                className="bg-muted text-muted-foreground flex shrink-0 items-center justify-center rounded-full text-[10px] font-medium uppercase"
            >
                {domain[0]}
            </span>
        );
    }

    return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
            src={`https://www.google.com/s2/favicons?domain=${domain}&sz=64`}
            alt=""
            width={size}
            height={size}
            onError={() => setFailed(true)}
            className="bg-muted shrink-0 rounded-full object-cover"
        />
    );
}

export function SourcesList({ sources }: { sources: SourceLink[] }) {
    const [open, setOpen] = useState(false);

    return (
        <div className="flex flex-col gap-2">
            {/* Collapsed row: stacked logos + "5 sources" */}
            <button
                type="button"
                onClick={() => setOpen(!open)}
                className="bg-muted hover:bg-muted/70 flex w-fit items-center gap-2.5 rounded-full py-1.5 pr-3 pl-2 text-[13px]"
            >
                <span className="flex">
                    {sources.slice(0, 4).map((source, i) => (
                        <span key={source.url} className={cn("rounded-full", i > 0 && "-ml-2")}>
                            <span className="ring-muted block rounded-full ring-2">
                                <SiteIcon url={source.url} size={20} />
                            </span>
                        </span>
                    ))}
                </span>
                <span>
                    {sources.length} {sources.length === 1 ? "source" : "sources"}
                </span>
                <ChevronDown
                    className={cn("text-muted-foreground size-3.5 transition-transform", open && "rotate-180")}
                />
            </button>

            {/* Expanded list: logo, title, website */}
            {open && (
                <div className="divide-border border-border divide-y overflow-hidden rounded-xl border">
                    {sources.map((source, i) => (
                        <a
                            key={source.url}
                            href={source.url}
                            target="_blank"
                            rel="noreferrer"
                            className="hover:bg-muted flex items-center gap-3 px-3.5 py-2.5"
                        >
                            <SiteIcon url={source.url} size={24} />
                            <span className="min-w-0 flex-1">
                                <span className="line-clamp-1 block text-[13px] font-medium">{source.title}</span>
                                <span className="text-muted-foreground block text-xs">{getDomain(source.url)}</span>
                            </span>
                            <span className="bg-muted text-muted-foreground rounded-md px-1.5 py-0.5 text-[11px]">
                                {i + 1}
                            </span>
                        </a>
                    ))}
                </div>
            )}
        </div>
    );
}