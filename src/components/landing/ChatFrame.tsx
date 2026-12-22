"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { Code, Download, Eye, File, Maximize2, Plus, RefreshCw, Share, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MessageBubble } from "@/components/chat/MessageBubble";
import { Logo } from "@/components/icons/Logo";
import { DEFAULT_CODING_MODEL_ID, MODELS } from "@/lib/models";
import { demoHabits } from "@/lib/data/chatDemo";
import { BackendCard } from "@/components/chat/BackendCard";
import type { ChatArtifact, ChatMessage } from "@/lib/types";
import { cn } from "@/lib/utils";
import { DemoPrompt } from "./DemoPrompt";

// Syntax highlighting is only needed once the Code tab shows
const CodeView = dynamic(() => import("@/components/chat/CodeView").then((m) => m.CodeView), {
  ssr: false,
});

const noop = () => {};

// ---- Sidebar (static copy of the app sidebar) ----
function DemoSidebar({ title, started }: { title: string; started: boolean }) {
  const recent = started
    ? [title, "Weekly meal plan", "Fix login redirect"]
    : ["Weekly meal plan", "Fix login redirect"];
  return (
    <aside className="bg-sidebar border-sidebar-border text-sidebar-foreground hidden w-60 shrink-0 flex-col border-r lg:flex">
      <div className="border-sidebar-border flex h-13 shrink-0 items-center border-b px-3">
        <Logo />
      </div>
      <div className="p-2">
        <div className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm">
          <Plus className="size-4" />
          New Chat
        </div>
        <p className="text-sidebar-foreground/70 mt-3 px-2 py-1.5 text-xs">Recent Chats</p>
        {recent.map((chat, i) => (
          <div
            key={chat}
            className={cn(
              "truncate rounded-md px-2 py-1.5 text-sm",
              started && i === 0 && "bg-sidebar-accent text-sidebar-accent-foreground",
            )}
          >
            {chat}
          </div>
        ))}
      </div>
    </aside>
  );
}

// ---- The habit tracker shown in the preview. It is an iframe in the app, so it keeps its own light page. ----
function DemoApp({ checks }: { checks: number }) {
  return (
    <div className="flex-1 overflow-hidden bg-white p-6 text-neutral-900">
      <div className="mx-auto max-w-sm">
        <h3 className="mb-4 text-xl font-semibold">Habit tracker</h3>
        <div className="space-y-2.5">
          {demoHabits.map((habit, i) => {
            const done = i < checks;
            return (
              <div
                key={habit.name}
                className="flex items-center gap-3 rounded-xl border border-neutral-200 px-3.5 py-3"
              >
                <span
                  className={cn(
                    "flex size-6 shrink-0 items-center justify-center rounded-full border-2 text-xs text-white transition-colors duration-300",
                    done ? "border-emerald-500 bg-emerald-500" : "border-neutral-300",
                  )}
                >
                  {done && "✓"}
                </span>
                <span className={cn("flex-1 text-sm", done && "text-neutral-400 line-through")}>
                  {habit.name}
                </span>
                <span className="rounded-full bg-orange-50 px-2 py-0.5 text-xs text-orange-600">
                  🔥 {habit.streak + (done ? 1 : 0)}
                </span>
              </div>
            );
          })}
        </div>
        <div className="mt-4 flex gap-2">
          <div className="flex-1 rounded-lg border border-neutral-200 px-3 py-2 text-sm text-neutral-400">
            Add a habit…
          </div>
          <div className="rounded-lg bg-neutral-900 px-3.5 py-2 text-sm text-white">Add</div>
        </div>
      </div>
    </div>
  );
}

// ---- Right-hand panel (same top bar and tabs as ArtifactPanel) ----
function DemoPanel({
  artifact,
  tab,
  checks,
}: {
  artifact: ChatArtifact;
  tab: "preview" | "code";
  checks: number;
}) {
  const paths = Object.keys(artifact.files);
  const selected = paths[0];
  return (
    <aside className="bg-background border-border hidden w-1/2 shrink-0 flex-col border-l md:flex">
      <Tabs value={tab} className="min-h-0 flex-1 gap-0">
        <div className="border-border flex h-13 shrink-0 items-center gap-2 border-b px-3">
          <Button variant="ghost" size="icon-sm" tabIndex={-1}>
            <X />
          </Button>
          <p className="min-w-0 flex-1 truncate text-sm font-medium">{artifact.title}</p>
          <TabsList>
            <TabsTrigger value="preview" aria-label="Preview">
              <Eye />
            </TabsTrigger>
            <TabsTrigger value="code" aria-label="Code">
              <Code />
            </TabsTrigger>
          </TabsList>
          <Button variant="outline" size="sm" tabIndex={-1}>
            <Download />
            <span className="hidden xl:inline">Download .zip</span>
          </Button>
          <Button variant="outline" size="sm" tabIndex={-1} className="hidden xl:inline-flex">
            <Maximize2 className="mr-2" />
            Expand
          </Button>
        </div>
        <TabsContent value="preview" className="flex min-h-0 flex-1 flex-col">
          {artifact.kind === "express" ? (
            <BackendCard artifact={artifact} />
          ) : (
            <>
              <div className="border-border flex shrink-0 items-center gap-2 border-b px-3 py-2">
                <Button variant="ghost" size="icon-sm" tabIndex={-1}>
                  <RefreshCw />
                </Button>
                <p className="text-muted-foreground min-w-0 flex-1 truncate text-xs">
                  React app running in your browser
                </p>
              </div>
              <DemoApp checks={checks} />
            </>
          )}
        </TabsContent>
        <TabsContent value="code" className="flex min-h-0 flex-1">
          <div className="border-border w-44 shrink-0 overflow-hidden border-r p-2">
            {paths.map((path) => (
              <div
                key={path}
                className={cn(
                  "truncate rounded-md px-2 py-1 font-mono text-xs",
                  path === selected ? "bg-muted text-foreground" : "text-muted-foreground",
                )}
              >
                {path}
              </div>
            ))}
          </div>
          <CodeView code={artifact.files[selected]} path={selected} />
        </TabsContent>
      </Tabs>
    </aside>
  );
}

/** Everything a screen of the chat needs. The landing page fills it in with finished examples. */
export interface FrameState {
  messages: ChatMessage[];
  title: string;
  input: string;
  menuOpen: boolean;
  menuIndex: number;
  /** The message whose files are open in the side panel */
  openId: string | null;
  panel: null | { tab: "preview" | "code"; checks: number; artifact: ChatArtifact };
}

/**
 * One screen of the chat (sidebar, header, messages, prompt, side panel), drawn by the app's own
 * components (MessageBubble, CommandMenu, BackendCard, CodeView) from the state given.
 */
export function ChatFrame({ state }: { state: FrameState }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const started = state.messages.length > 0;
  const last = state.messages[state.messages.length - 1];
  const responding = last?.role === "assistant" && last.status === "working";

  // Open at the newest message, like the chat does
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [state.messages]);

  return (
    <div className="bg-background pointer-events-none flex h-full w-full overflow-hidden select-none">
      <DemoSidebar title={state.title} started={started} />

      <div className="flex min-w-0 flex-1">
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <header className="border-border bg-background flex h-13 shrink-0 items-center justify-between border-b px-3">
            <h1 className="text-foreground min-w-0 truncate text-sm font-medium">{state.title}</h1>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={!started} tabIndex={-1}>
                <File />
              </Button>
              <Button variant="outline" size="sm" disabled={!started} tabIndex={-1}>
                <Share /> Share
              </Button>
            </div>
          </header>

          {started ? (
            <>
              <div
                ref={scrollRef}
                className="min-h-0 flex-1 [scrollbar-width:none] overflow-y-auto"
              >
                <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6">
                  {state.messages.map((message) => (
                    <MessageBubble
                      key={message.id}
                      message={message}
                      openId={state.openId}
                      onOpenArtifact={noop}
                      continueModelLabel={MODELS[DEFAULT_CODING_MODEL_ID].label}
                    />
                  ))}
                </div>
              </div>
              <div className="bg-background shrink-0 px-4 pt-2 pb-4">
                <div className="mx-auto w-full max-w-3xl">
                  <DemoPrompt
                    input={state.input}
                    menuOpen={state.menuOpen}
                    menuIndex={state.menuIndex}
                    responding={responding}
                  />
                </div>
              </div>
            </>
          ) : (
            <div className="flex min-h-0 flex-1 flex-col items-center justify-center px-4">
              <div className="w-full max-w-3xl">
                <p className="text-foreground mb-4 text-center text-lg font-medium">
                  What can I help with?
                </p>
                <DemoPrompt
                  input={state.input}
                  menuOpen={state.menuOpen}
                  menuIndex={state.menuIndex}
                  responding={false}
                />
              </div>
            </div>
          )}
        </div>

        {state.panel && (
          <DemoPanel
            artifact={state.panel.artifact}
            tab={state.panel.tab}
            checks={state.panel.checks}
          />
        )}
      </div>
    </div>
  );
}
