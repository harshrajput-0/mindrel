import { cleanPath } from "@/lib/files";
import { REACT_RUNTIME_SOURCE } from "@/lib/react-runtime";
import { NEXT_RUNTIME_SOURCE } from "@/lib/next-runtime";
import type { ProjectKind } from "@/lib/kind";

// Builds ONE html document from the saved files, to show in a sandboxed iframe (srcDoc).
// The agent's code only ever goes into that iframe, never into the Mindrel page.

// Pinned versions (chosen on purpose, not "latest")
const REACT_URL = "https://cdn.jsdelivr.net/npm/react@18.3.1/umd/react.production.min.js";
const REACT_DOM_URL =
  "https://cdn.jsdelivr.net/npm/react-dom@18.3.1/umd/react-dom.production.min.js";
// (this build looks for React in window.react, so the document sets that just before it loads)
const LUCIDE_URL = "https://cdn.jsdelivr.net/npm/lucide-react@0.383.0/dist/umd/lucide-react.min.js";
const BABEL_URL = "https://cdn.jsdelivr.net/npm/@babel/standalone@7.26.4/babel.min.js";
// Tailwind 4 in the browser: the same major version the Next.js starter and the Vite project use
const TAILWIND_URL = "https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4.3.5";

function escapeHtml(text: string) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// A page with just a message (for "no index.html yet" and similar)
function messageDocument(message: string) {
  return `<!doctype html><html><body style="margin:0;padding:24px;font:14px system-ui,sans-serif;color:#555">${escapeHtml(message)}</body></html>`;
}

// Finds the file a page refers to: "style.css", "./style.css", "/style.css", "style.css?v=2".
// Web addresses (https://..., //...) are not files of ours.
function findFile(files: Record<string, string>, ref: string | null): string | undefined {
  if (!ref) return undefined;
  const name = ref.split("#")[0].split("?")[0].trim();
  if (/^[a-z][a-z0-9+.-]*:/i.test(name) || name.startsWith("//")) return undefined;
  const path = cleanPath(name);
  return path ? files[path] : undefined;
}

// Static website: put style.css and script.js INTO index.html, so it works as one document
function buildStaticDocument(files: Record<string, string>): string {
  const html = files["index.html"];
  if (html === undefined) return messageDocument("There is no index.html yet.");

  // DOMParser only reads the text. It does not run any script.
  const doc = new DOMParser().parseFromString(html, "text/html");

  doc.querySelectorAll('link[rel~="stylesheet"][href]').forEach((link) => {
    const css = findFile(files, link.getAttribute("href"));
    if (css === undefined) return;
    const style = doc.createElement("style");
    style.textContent = css.replace(/<\/style/gi, "<\\/style");
    link.replaceWith(style);
  });

  doc.querySelectorAll("script[src]").forEach((script) => {
    const js = findFile(files, script.getAttribute("src"));
    if (js === undefined) return;
    const inline = doc.createElement("script");
    const type = script.getAttribute("type");
    if (type) inline.setAttribute("type", type);
    inline.textContent = js.replace(/<\/script/gi, "<\\/script");
    script.replaceWith(inline);
  });

  // <img src="logo.svg"> where logo.svg is one of our files
  doc.querySelectorAll("img[src]").forEach((img) => {
    const src = img.getAttribute("src");
    const svg = findFile(files, src);
    if (svg !== undefined && src?.split("?")[0].toLowerCase().endsWith(".svg")) {
      img.setAttribute("src", `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);
    }
  });

  return `<!doctype html>\n${doc.documentElement.outerHTML}`;
}

// The CSS goes into a Tailwind-aware style tag. The "@import tailwindcss" line is not needed there
// (the browser build already includes Tailwind), so it is removed.
function cleanCss(css: string) {
  return css.replace(/@import\s+["']tailwindcss["'];?/g, "").replace(/<\/style/gi, "<\\/style");
}

// React app that runs in the browser: React, Babel and Tailwind come from a CDN
function buildReactDocument(files: Record<string, string>): string {
  const code: Record<string, string> = {};
  let css = "";
  for (const [path, content] of Object.entries(files)) {
    if (/\.(jsx|js)$/.test(path)) code[path] = content;
    else if (path.endsWith(".css")) css += `${content}\n`;
  }

  const usesLucide = Object.values(code).some((c) => c.includes("lucide-react"));
  // "<" is escaped so the files can never close the script tag they sit in
  const filesJson = JSON.stringify(code).replace(/</g, "\\u003c");

  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<script src="${TAILWIND_URL}"></script>
<style type="text/tailwindcss">${cleanCss(css)}</style>
<script src="${REACT_URL}"></script>
<script src="${REACT_DOM_URL}"></script>
${
  usesLucide
    ? `<script>window.react = window.React;</script>
<script src="${LUCIDE_URL}"></script>`
    : ""
}
<script src="${BABEL_URL}"></script>
</head>
<body>
<div id="root"></div>
<script type="application/json" id="mindrel-files">${filesJson}</script>
<script>${REACT_RUNTIME_SOURCE}</script>
</body>
</html>`;
}

// Config files are never loaded by the preview, so they are not sent to the iframe
const CONFIG_FILE = /(^|\/)(next|eslint|postcss|tailwind|vite)\.config\.[a-z]+$/;

// Pages of the app that can be opened directly (no [dynamic] parts), like "/" and "/about"
export function listNextRoutes(files: Record<string, string>): string[] {
  const routes: string[] = [];
  for (const path of Object.keys(files)) {
    const match = /^app\/(.*\/)?page\.(tsx|jsx|ts|js)$/.exec(path);
    if (!match) continue;
    const parts = (match[1] ?? "").split("/").filter(Boolean);
    const urlParts = parts.filter((part) => !(part.startsWith("(") && part.endsWith(")")));
    if (urlParts.some((part) => part.startsWith("["))) continue;
    routes.push(`/${urlParts.join("/")}`);
  }
  return [...new Set(routes)].sort((a, b) => a.length - b.length || a.localeCompare(b));
}

// Next.js app in the browser: a limited quick preview (no server). See next-runtime.ts for what it supports.
function buildNextDocument(files: Record<string, string>, path: string): string {
  const code: Record<string, string> = {};
  let css = "";
  for (const [filePath, content] of Object.entries(files)) {
    if (/\.(tsx|ts|jsx|js)$/.test(filePath) && !CONFIG_FILE.test(filePath))
      code[filePath] = content;
    else if (filePath.endsWith(".css")) css += `${content}\n`;
  }

  const usesLucide = Object.values(code).some((c) => c.includes("lucide-react"));
  // "<" is escaped so the files can never close the script tag they sit in
  const payload = JSON.stringify({ files: code, path }).replace(/</g, "\\u003c");

  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<script src="${TAILWIND_URL}"></script>
<style type="text/tailwindcss">${cleanCss(css)}</style>
<style>#root > div { min-height: 100vh; }</style>
<script src="${REACT_URL}"></script>
<script src="${REACT_DOM_URL}"></script>
${usesLucide ? `<script>window.react = window.React;</script>\n<script src="${LUCIDE_URL}"></script>` : ""}
<script src="${BABEL_URL}"></script>
</head>
<body>
<div id="root"></div>
<script type="application/json" id="mindrel-files">${payload}</script>
<script>${NEXT_RUNTIME_SOURCE}</script>
</body>
</html>`;
}

// Returns the document to show in the preview iframe. "express" has no preview (it is a backend), so null.
// `options.path` is the page to open first (Next.js only).
export function buildPreviewDocument(
  kind: ProjectKind,
  files: Record<string, string>,
  options: { path?: string } = {},
): string | null {
  if (kind === "static") return buildStaticDocument(files);
  if (kind === "react") return buildReactDocument(files);
  if (kind === "next") return buildNextDocument(files, options.path ?? "/");
  return null;
}
