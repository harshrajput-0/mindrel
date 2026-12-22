"use client";

import { useEffect, useState } from "react";
import { codeToHtml, bundledLanguages } from "shiki";

// "src/app/page.tsx" -> "tsx". Unknown extensions fall back to plain text.
function langFromPath(path: string): string {
  const ext = path.split(".").pop()?.toLowerCase() ?? "";
  const alias: Record<string, string> = {
    mjs: "js",
    cjs: "js",
    yml: "yaml",
    md: "markdown",
    env: "dotenv",
  };
  const lang = alias[ext] ?? ext;
  return lang in bundledLanguages ? lang : "text";
}

export function CodeView({ code, path }: { code: string; path: string }) {
  const [html, setHtml] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    codeToHtml(code, {
      lang: langFromPath(path),
      themes: { light: "github-light", dark: "github-dark" },
      defaultColor: false,
    }).then((result) => {
      if (!cancelled) setHtml(result);
    });
    return () => {
      cancelled = true;
    };
  }, [code, path]);

  return (
    <div className="relative min-h-0 min-w-0 flex-1">
      <div className="code-scroll absolute inset-0 overflow-x-hidden overflow-y-auto">
        {html ? (
          <div
            className="code-view font-mono text-xs leading-6"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        ) : (
          <pre className="p-3 font-mono text-xs leading-6 wrap-break-word whitespace-pre-wrap">
            {code}
          </pre>
        )}
      </div>
    </div>
  );
}
