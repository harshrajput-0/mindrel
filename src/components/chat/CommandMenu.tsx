"use client";

import { Hammer, Paperclip, Rocket, Search, type LucideIcon } from "lucide-react";
import { cn } from "cn";
import { Switch } from "@/components/ui/switch";
import type { CommandId, CommandItem } from "@/lib/commands";

const ICONS: Record<CommandId, LucideIcon> = {
  files: Paperclip,
  build: Hammer,
  research: Search,
  live: Rocket,
};

interface CommandMenuProps {
  commands: CommandItem[];
  activeIndex: number;
  liveSandbox: boolean;
  onHover: (index: number) => void;
  onSelect: (id: CommandId) => void;
}

// The "/" menu. It opens right above the prompt box and is as wide as it.
// Mouse down is stopped so the textarea keeps its focus while you click.
export function CommandMenu({
  commands,
  activeIndex,
  liveSandbox,
  onHover,
  onSelect,
}: CommandMenuProps) {
  return (
    <div
      role="listbox"
      aria-label="Commands"
      onMouseDown={(e) => e.preventDefault()}
      className="bg-popover text-popover-foreground ring-foreground/10 animate-in fade-in-0 slide-in-from-bottom-1 absolute inset-x-0 bottom-full z-50 mb-2 rounded-2xl p-1.5 shadow-md ring-1 duration-100"
    >
      {commands.length === 0 && (
        <p className="text-muted-foreground px-2.5 py-2 text-[13px]">No commands match</p>
      )}

      {commands.map((c, i) => {
        const Icon = ICONS[c.id];
        return (
          <div
            key={c.id}
            role="option"
            aria-selected={i === activeIndex}
            aria-checked={c.toggle ? liveSandbox : undefined}
            onMouseMove={() => i !== activeIndex && onHover(i)}
            onClick={() => onSelect(c.id)}
            className={cn(
              "flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm",
              i === activeIndex && "bg-accent",
            )}
          >
            <Icon className="text-muted-foreground size-4 shrink-0" />
            <span>{c.label}</span>
            <span className="text-muted-foreground min-w-0 truncate text-xs">{c.hint}</span>
            {c.toggle && (
              <Switch
                checked={liveSandbox}
                tabIndex={-1}
                aria-hidden
                className="pointer-events-none ml-auto"
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
