"use client";

import {
  ArrowUp,
  AudioLines,
  ChevronDown,
  Hammer,
  Mic,
  Paperclip,
  Search,
  Square,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CommandMenu } from "@/components/chat/CommandMenu";
import { COMMANDS, parseBuildCommand, parseResearchCommand } from "@/lib/chat";
import { KIND_LABELS, detectKind } from "@/lib/project";
import { DEFAULT_CHAT_MODEL_ID, DEFAULT_CODING_MODEL_ID, MODELS } from "@/lib/models";

const noop = () => {};

/** The prompt box, drawn with the same markup as PromptInput and driven by a script. */
export function DemoPrompt({
  input,
  menuOpen = false,
  menuIndex = 0,
  responding = false,
}: {
  input: string;
  menuOpen?: boolean;
  menuIndex?: number;
  responding?: boolean;
}) {
  const build = menuOpen ? null : parseBuildCommand(input);
  const research = menuOpen ? null : parseResearchCommand(input);
  const kind = build?.isBuild ? detectKind(build.prompt) : null;
  const badge = build?.isBuild ? (kind ? `Build: ${KIND_LABELS[kind]}` : "Build") : null;
  const shown = MODELS[badge ? DEFAULT_CODING_MODEL_ID : DEFAULT_CHAT_MODEL_ID].label;
  const text = menuOpen ? input.slice(1) : input;
  const canSend = !menuOpen && input.trim().length > 0;

  return (
    <div className="relative w-full">
      {menuOpen && (
        <CommandMenu
          commands={COMMANDS}
          activeIndex={menuIndex}
          liveSandbox={false}
          onHover={noop}
          onSelect={noop}
        />
      )}
      <div className="border-input bg-muted flex items-center gap-1 rounded-full border p-1.5 shadow-sm">
        <Button type="button" variant="ghost" size="icon-sm" className="shrink-0 rounded-full">
          <Paperclip />
        </Button>
        {badge && (
          <Badge variant="outline" className="bg-background">
            <Hammer />
            {badge}
          </Badge>
        )}
        {research?.isResearch && (
          <Badge variant="outline" className="bg-background">
            <Search />
            Research
          </Badge>
        )}
        {menuOpen && <span className="text-muted-foreground pl-1.5 text-sm leading-6">/</span>}
        <div className="min-w-0 flex-1 truncate px-1.5 py-1.5 text-sm leading-6">
          {text ? (
            <span>{text}</span>
          ) : (
            <span className="text-muted-foreground">
              {menuOpen ? "Type to filter" : "Ask anything"}
            </span>
          )}
          {!responding && <span className="lp-cursor" />}
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-muted-foreground shrink-0 gap-1 rounded-full"
        >
          <span className="truncate">{shown}</span>
          <ChevronDown className="size-3.5 shrink-0" />
        </Button>
        {!responding && input === "" && !menuOpen && (
          <>
            <Button type="button" variant="ghost" size="icon-sm" className="shrink-0 rounded-full">
              <Mic />
            </Button>
            <Button type="button" variant="ghost" size="icon-sm" className="shrink-0 rounded-full">
              <AudioLines />
            </Button>
          </>
        )}
        {responding ? (
          <Button type="button" size="icon" className="shrink-0 rounded-full">
            <Square className="size-3.5 fill-current" />
          </Button>
        ) : (
          <Button
            type="button"
            size="icon"
            disabled={!canSend}
            className="disabled:bg-muted disabled:text-muted-foreground shrink-0 rounded-full disabled:opacity-100"
          >
            <ArrowUp className="size-4.5" strokeWidth={2.5} />
          </Button>
        )}
      </div>
    </div>
  );
}
