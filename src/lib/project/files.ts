import { APP_DIR } from "@/lib/constants";

// Change "/home/user/app/app/page.tsx" into "app/page.tsx" or ./app/page.tsx to /app/page.tsx
// Return null if path is not safe
export function cleanPath(input: string): string | null {
  let path = input.trim().replaceAll("\\", "/");

  if (path.startsWith(`${APP_DIR}/`)) path = path.slice(APP_DIR.length + 1);
  path = path.replace(/^(\.\/)+/, "").replace(/^\/+/, "");

  if (!path) return null;
  if (path.length > 200) return null;
  if (path.includes("\0")) return null;

  const parts = path.split("/");

  if (parts.some((part) => part === "" || part === "." || part === "..")) return null;

  if (parts[0] === "node_modules" || parts[0] === ".next" || parts[0] === ".git") return null;
  if (/(^|\/)(package-lock\.json|yarn\.lock|pnpm-lock\.yaml)$/.test(path)) return null;

  return path;
}

//
//
// Save only files with safe path (before writing in sandbox or zipping it)
export function onlySafeFiles(files: Record<string, string>): Record<string, string> {
  const safe: Record<string, string> = {};

  for (const [path, content] of Object.entries(files)) {
    const clean = cleanPath(path);
    if (clean && typeof content === "string") safe[clean] = content;
  }
  return safe;
}
