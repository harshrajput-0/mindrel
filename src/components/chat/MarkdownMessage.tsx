"use client";

import { useState, isValidElement, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import { Check, Copy } from "lucide-react";

// Get the plain text out of a React element (used for the Copy button)
function getText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(getText).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) return getText(node.props.children);
  return "";
}

// A code block with the language name and a Copy button
function CodeBlock({ children }: { children?: ReactNode }) {
  const [copied, setCopied] = useState(false);

  const codeElement = isValidElement<{ className?: string; children?: ReactNode }>(children)
    ? children
    : null;
  const language = /language-([\w-]+)/.exec(codeElement?.props.className ?? "")?.[1] ?? "text";
  const code = getText(codeElement?.props.children).replace(/\n$/, "");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard can be blocked (for example on http), so just do nothing
    }
  };

  return (
    <div className="code-block border-border bg-muted/50 my-6 overflow-hidden rounded-xl border">
      <div className="border-border text-muted-foreground flex items-center justify-between border-b py-2.5 pr-2 pl-3.5 text-xs">
        <span>{language}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="hover:bg-accent hover:text-foreground flex items-center gap-1.5 rounded-md px-2 py-1"
        >
          {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto px-3.5 py-4 font-mono text-[12.5px] leading-relaxed">
        {children}
      </pre>
    </div>
  );
}

// Shows the model's Markdown reply as nicely formatted text
export function MarkdownMessage({
  text,
  streaming = false,
}: {
  text: string;
  streaming?: boolean;
}) {
  return (
    <div
      className={`markdown text-foreground space-y-4 text-sm leading-[1.7] *:first:mt-0 ${streaming ? "streaming" : ""}`}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]} // tables, strikethrough
        rehypePlugins={[[rehypeHighlight, { detect: true }]]} // code colors
        components={{
          h1: ({ children }) => <h1 className="mt-8 text-xl font-semibold">{children}</h1>,
          h2: ({ children }) => <h2 className="mt-7 text-lg font-semibold">{children}</h2>,
          h3: ({ children }) => <h3 className="mt-6 text-base font-semibold">{children}</h3>,
          hr: () => <hr className="border-border my-6" />,
          li: ({ children }) => <li className="pl-1 [&>ol]:mt-2 [&>ul]:mt-2">{children}</li>,
          ul: ({ children }) => (
            <ul className="marker:text-muted-foreground list-disc space-y-2 pl-6">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="marker:text-muted-foreground list-decimal space-y-2 pl-6">{children}</ol>
          ),
          strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
          blockquote: ({ children }) => (
            <blockquote className="border-border text-muted-foreground border-l-2 pl-3.5">
              {children}
            </blockquote>
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-2"
            >
              {children}
            </a>
          ),
          table: ({ children }) => (
            <div className="border-border overflow-x-auto rounded-lg border">
              <table className="w-full border-collapse text-[13px]">{children}</table>
            </div>
          ),
          th: ({ children }) => (
            <th className="border-border bg-muted border-b px-3 py-1.5 text-left font-medium">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border-border border-b px-3 py-1.5 last:border-b-0">{children}</td>
          ),
          pre: ({ children }) => <CodeBlock>{children}</CodeBlock>,
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  );
}
