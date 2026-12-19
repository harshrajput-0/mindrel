"use client";

import { useEffect, useState } from "react";
import { codeToHtml, bundledLanguages } from "shiki";

// Detect the language from the file extension and fall back to plain text if unsupported.
function langFromPath(path: string): string {
  const ext = path.split(".").pop()?.toLowerCase() ?? "";
  const alias: Record<string, string> = { mjs: "js", cjs: "js", yml: "yaml", md: "markdown" };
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

  // Show plain code until shiki highlighting is ready
  if (!html) {
    return (
      <pre className="min-w-0 flex-1 overflow-auto p-3 font-mono text-xs leading-6">{code}</pre>
    );
  }

  return (
    <div
      className="code-view min-w-0 flex-1 overflow-auto font-mono text-xs leading-6"
      dangerouslySetInnerHTML={{ __html: html }} // Render Shiki's highlighted HTML.
    />
  );
}
