"use client";

import { Check } from "lucide-react";
import { THEMES, type ColorThemeId } from "@/themes";
import { cn } from "@/lib/utils";
import type { Theme } from "@/hooks/useTheme";

interface ThemePickerProps {
  value: ColorThemeId;
  /** Light or dark: the previews are drawn in the mode you are using now */
  mode: Theme;
  onChange: (id: ColorThemeId) => void;
}

/**
 * Grid of theme cards. Each preview is a small box that sets its own
 * `data-theme`, so it is painted by the real theme CSS: a new theme added to
 * src/themes shows up here with a correct preview and no extra work.
 */
export function ThemePicker({ value, mode, onChange }: ThemePickerProps) {
  return (
    <div role="radiogroup" aria-label="Color theme" className="grid grid-cols-2 gap-2.5">
      {THEMES.map((t) => {
        const selected = t.id === value;
        return (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(t.id)}
            className={cn(
              "rounded-xl border p-1.5 text-left transition-colors",
              selected ? "border-foreground" : "border-border hover:border-foreground/40",
            )}
          >
            <div
              data-theme={t.id}
              className={cn(
                mode === "dark" && "dark",
                "bg-background border-border flex h-16 flex-col gap-1.5 overflow-hidden rounded-lg border p-2",
              )}
            >
              <div className="flex items-center gap-1">
                <span className="bg-primary h-2 w-7 rounded-full" />
                <span className="bg-foreground/30 h-2 w-4 rounded-full" />
              </div>
              <div className="flex flex-1 gap-1.5">
                <div className="bg-card border-border flex-1 rounded-md border" />
                <div className="bg-secondary w-4 rounded-md" />
                <div className="bg-accent border-border w-4 rounded-md border" />
              </div>
            </div>
            <div className="flex items-center justify-between px-1 pt-1.5">
              <span className="text-foreground text-[13px] font-medium">{t.name}</span>
              {selected && <Check className="h-3.5 w-3.5" />}
            </div>
            <p className="text-sub px-1 pb-0.5 text-[11.5px] leading-snug">{t.description}</p>
          </button>
        );
      })}
    </div>
  );
}
