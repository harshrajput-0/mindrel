"use client";

import { Sun, Moon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { accentSwatches } from "@/lib/data";
import { cn } from "@/lib/utils";
import { ReadAloudSettings } from "./ReadAloudSettings";
import { VoiceSettings } from "./VoiceSettings";
import type { Theme } from "@/hooks/useTheme";
import type { Density } from "@/lib/types";
import type { ColorThemeId } from "@/themes";
import { ThemePicker } from "./ThemePicker";
import { FONTS, type FontId } from "@/themes/fonts";

interface PreferencesTabProps {
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
  colorTheme: ColorThemeId;
  onColorThemeChange: (id: ColorThemeId) => void;
  font: FontId;
  onFontChange: (font: FontId) => void;
  density: Density;
  onDensityChange: (density: Density) => void;
  accent: string;
  onAccentChange: (accent: string) => void;
}

export function PreferencesTab({
  theme,
  onThemeChange,
  colorTheme,
  onColorThemeChange,
  font,
  onFontChange,
  density,
  onDensityChange,
  accent,
  onAccentChange,
}: PreferencesTabProps) {
  return (
    <div className="flex flex-col gap-6 py-4">
      <div>
        <p className="text-sub mb-2 text-[12.5px]">Mode</p>
        <div className="flex gap-2">
          <Button
            type="button"
            variant={theme === "light" ? "secondary" : "outline"}
            className="h-auto flex-1 gap-1.5 rounded-lg py-2.5 text-sm"
            onClick={() => onThemeChange("light")}
          >
            <Sun className="h-3.5 w-3.5" />
            Light
          </Button>
          <Button
            type="button"
            variant={theme === "dark" ? "secondary" : "outline"}
            className="h-auto flex-1 gap-1.5 rounded-lg py-2.5 text-sm"
            onClick={() => onThemeChange("dark")}
          >
            <Moon className="h-3.5 w-3.5" />
            Dark
          </Button>
        </div>
      </div>

      <div>
        <p className="text-sub mb-2 text-[12.5px]">Color theme</p>
        <ThemePicker value={colorTheme} mode={theme} onChange={onColorThemeChange} />
      </div>

      <div>
        <p className="text-sub mb-2 text-[12.5px]">Font</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {FONTS.map((f) => (
            <Button
              key={f.id}
              type="button"
              variant={font === f.id ? "secondary" : "outline"}
              aria-pressed={font === f.id}
              className="h-auto rounded-lg py-2.5 text-sm"
              style={{ fontFamily: f.family }}
              onClick={() => onFontChange(f.id)}
            >
              {f.name}
            </Button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-sub mb-2 text-[12.5px]">Message spacing</p>
        <div className="flex gap-2">
          <Button
            type="button"
            variant={density === "comfortable" ? "secondary" : "outline"}
            className="h-auto flex-1 rounded-lg py-2.5 text-sm"
            onClick={() => onDensityChange("comfortable")}
          >
            Comfortable
          </Button>
          <Button
            type="button"
            variant={density === "compact" ? "secondary" : "outline"}
            className="h-auto flex-1 rounded-lg py-2.5 text-sm"
            onClick={() => onDensityChange("compact")}
          >
            Compact
          </Button>
        </div>
      </div>

      <div>
        <p className="text-sub mb-2 text-[12.5px]">Accent color</p>
        <div className="flex gap-2">
          {accentSwatches.map((color) => (
            <button
              key={color}
              type="button"
              aria-label={color}
              onClick={() => onAccentChange(color)}
              className={cn(
                "h-6.5 w-6.5 rounded-full border-2 transition-colors",
                color.toLowerCase() === accent.toLowerCase()
                  ? "border-foreground"
                  : "border-transparent",
              )}
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
      </div>

      <VoiceSettings />

      <ReadAloudSettings />
    </div>
  );
}
