"use client";

import { useEffect, useState } from "react";
import {
  COLOR_THEME_STORAGE_KEY,
  DEFAULT_COLOR_THEME,
  MODE_STORAGE_KEY,
  isColorThemeId,
  type ColorThemeId,
} from "@/themes";
import { FONT_STORAGE_KEY, isFontId, type FontId } from "@/themes/fonts";

export type Theme = "light" | "dark";

/**
 * Single source of truth for appearance. Two independent settings:
 *  - `theme`: light or dark. The `dark` class on <html> (matches the
 *    `.dark { ... }` blocks in the CSS).
 *  - `colorTheme`: the palette (Notebook, Cosmic Night, ...). The
 *    `data-theme` attribute on <html>. The list lives in src/themes.
 * Both are saved in localStorage. ThemeToggle (header icon) and the Settings
 * "Appearance" tab read from this hook.
 */
export function useTheme() {
  const [theme, setThemeState] = useState<Theme>("light");
  const [colorTheme, setColorThemeState] = useState<ColorThemeId>(DEFAULT_COLOR_THEME);

  const [font, setFontState] = useState<FontId>("theme");

  // Several components use this hook. Follow <html>, so they all show the same values.
  useEffect(() => {
    const root = document.documentElement;
    const observer = new MutationObserver(() => {
      setThemeState(root.classList.contains("dark") ? "dark" : "light");
      const color = root.getAttribute("data-theme");
      if (isColorThemeId(color)) setColorThemeState(color);
      const next = root.getAttribute("data-font");
      setFontState(isFontId(next) ? next : "theme");
    });
    observer.observe(root, { attributeFilter: ["class", "data-theme", "data-font"] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const storedFont = localStorage.getItem(FONT_STORAGE_KEY);
    if (isFontId(storedFont)) {
      document.documentElement.setAttribute("data-font", storedFont);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFontState(storedFont);
    }

    const stored = localStorage.getItem(MODE_STORAGE_KEY);
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const next: Theme = stored === "dark" || (!stored && prefersDark) ? "dark" : "light";
    document.documentElement.classList.toggle("dark", next === "dark");

    setThemeState(next);

    const storedColor = localStorage.getItem(COLOR_THEME_STORAGE_KEY);
    const color = isColorThemeId(storedColor) ? storedColor : DEFAULT_COLOR_THEME;
    document.documentElement.setAttribute("data-theme", color);
    setColorThemeState(color);
  }, []);

  function setTheme(next: Theme) {
    document.documentElement.classList.toggle("dark", next === "dark");
    localStorage.setItem(MODE_STORAGE_KEY, next);
    setThemeState(next);
  }

  function toggleTheme() {
    setTheme(theme === "dark" ? "light" : "dark");
  }

  function setColorTheme(next: ColorThemeId) {
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem(COLOR_THEME_STORAGE_KEY, next);
    } catch {
      // Storage can be blocked: the theme just is not remembered
    }
    setColorThemeState(next);
  }

  function setFont(next: FontId) {
    document.documentElement.setAttribute("data-font", next);
    try {
      localStorage.setItem(FONT_STORAGE_KEY, next);
    } catch {
      // Storage can be blocked: the font just is not remembered
    }
    setFontState(next);
  }

  return { theme, setTheme, toggleTheme, colorTheme, setColorTheme, font, setFont };
}
