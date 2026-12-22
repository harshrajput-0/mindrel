export function makeTitle(text: string): string {
  const clean = text
    .replace(/^\s*\/(build|research)\b\s*/i, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!clean) return "New chat";
  return clean.length > 30 ? `${clean.slice(0, 30)}…` : clean;
}
