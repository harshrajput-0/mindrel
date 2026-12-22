// The font setting. "theme" keeps the theme's own font; the rest override it (see globals.css).
export const FONTS = [
  { id: "theme", name: "Theme default", family: undefined },
  { id: "inter", name: "Inter", family: "var(--font-inter)" },
  { id: "space-grotesk", name: "Space Grotesk", family: "var(--font-space-grotesk)" },
  { id: "story-script", name: "Story Script", family: "var(--font-story-script)" },
  { id: "vt323", name: "VT323", family: "var(--font-vt323)" },
  { id: "system", name: "System", family: "system-ui" },
] as const;

export type FontId = (typeof FONTS)[number]["id"];
export const FONT_STORAGE_KEY = "font";
export const isFontId = (value: unknown): value is FontId => FONTS.some((f) => f.id === value);
