"use client";

import { Fragment } from "react";
import { CodeChip } from "@/components/public/InlineCode";
import { goToDocs } from "@/hooks/useDocsPage";

/** Docs text: **bold**, `code` and [[page|label]] links to another docs page. */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[\[[^\]]+\]\])/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith("**")) {
          return (
            <strong key={i} className="text-foreground font-semibold">
              {part.slice(2, -2)}
            </strong>
          );
        }
        if (part.startsWith("`")) return <CodeChip key={i}>{part.slice(1, -1)}</CodeChip>;
        if (part.startsWith("[[")) {
          const [id, label] = part.slice(2, -2).split("|");
          return (
            <a
              key={i}
              href={`#${id}`}
              onClick={(e) => {
                e.preventDefault();
                goToDocs(id);
              }}
              className="text-signal underline underline-offset-4"
            >
              {label}
            </a>
          );
        }
        return <Fragment key={i}>{part}</Fragment>;
      })}
    </>
  );
}
