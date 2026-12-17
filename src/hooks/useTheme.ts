"use client";

import { useEffect, useState } from "react";

export type Theme = "light" | "dark";

/**
 * Single source of truth for light/dark. Reads/writes the `dark` class on
 * <html> (matches globals.css's `.dark { ... }` block) and persists the
 * choice in localStorage. ThemeToggle (the header icon button) and the
 * Settings "Preferences" tab both read from this hook instead of keeping
 * two separate pieces of state that could drift apart.
 */
export function useTheme() {
  const [theme, setThemeState] = useState<Theme>("light");

  useEffect(() => {
    const stored = localStorage.getItem("theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const next: Theme = stored === "dark" || (!stored && prefersDark) ? "dark" : "light";
    document.documentElement.classList.toggle("dark", next === "dark");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setThemeState(next);
  }, []);

  function setTheme(next: Theme) {
    document.documentElement.classList.toggle("dark", next === "dark");
    localStorage.setItem("theme", next);
    setThemeState(next);
  }

  function toggleTheme() {
    setTheme(theme === "dark" ? "light" : "dark");
  }

  return { theme, setTheme, toggleTheme };
}
