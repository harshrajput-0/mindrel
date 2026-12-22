/**
 * Registry of colour themes. See GUIDE.md in this folder for how to add one.
 *
 * Each id here must match a `[data-theme="<id>"]` block in a CSS file that is
 * imported from ./index.css (the "default" theme lives in globals.css).
 * Light/dark is separate: it is the `.dark` class on <html> (see useTheme).
 */
export const THEMES = [
  { id: "default", name: "Default", description: "Neutral black and white" },
  { id: "notebook", name: "Notebook", description: "Soft paper greys, firm borders" },
  { id: "perpetuity", name: "Perpetuity", description: "Teal, like a calm terminal" },
  { id: "clean-slate", name: "Clean Slate", description: "Cool slate with indigo" },
  { id: "cosmic-night", name: "Cosmic Night", description: "Deep violet and lavender" },
  { id: "amber-minimal", name: "Amber Minimal", description: "Clean white, warm amber" },
  { id: "ocean-breeze", name: "Ocean Breeze", description: "Fresh greens over sky blue" },
  { id: "graphite", name: "Graphite", description: "Crisp greys, strong contrast" },
  { id: "blueprint", name: "Blueprint", description: "Cobalt blue on cool white" },
  { id: "evergreen", name: "Evergreen", description: "Deep pine and sage" },
  { id: "mulberry", name: "Mulberry", description: "Plum berry on soft rose grey" },
] as const;

export type ColorThemeId = (typeof THEMES)[number]["id"];

export const DEFAULT_COLOR_THEME: ColorThemeId = "default";

/** localStorage keys. "theme" (light/dark) is the key the app already used. */
export const MODE_STORAGE_KEY = "theme";
export const COLOR_THEME_STORAGE_KEY = "color-theme";

export function isColorThemeId(value: unknown): value is ColorThemeId {
  return THEMES.some((t) => t.id === value);
}

/**
 * Tiny inline script that runs before first paint, so the saved theme and
 * light/dark mode are applied with no flash. Used by the root layout and
 * global-error. The ids are generated from THEMES, so it never goes stale.
 */
export function themeInitScript(): string {
  const ids = JSON.stringify(THEMES.map((t) => t.id));
  return `try{var d=document.documentElement,ids=${ids},c=localStorage.getItem("${COLOR_THEME_STORAGE_KEY}");d.setAttribute("data-theme",ids.indexOf(c)>-1?c:"${DEFAULT_COLOR_THEME}");var f=localStorage.getItem("font");if(f)d.setAttribute("data-font",f);var t=localStorage.getItem("${MODE_STORAGE_KEY}");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))d.classList.add("dark")}catch(e){}`;
}
