"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { Code, Download, Eye, File, Maximize2, Plus, RefreshCw, Share, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MessageBubble } from "@/components/chat/MessageBubble";
import { Logo } from "@/components/icons/Logo";
import { DEFAULT_CODING_MODEL_ID, MODELS } from "@/lib/models";
import { demoFiles, demoHabits, demoPlan } from "@/lib/data/chatDemo";
import { BUILD_ID, useChatDemo } from "@/hooks/useChatDemo";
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
function DemoPanel({ tab, checks }: { tab: "preview" | "code"; checks: number }) {
  const paths = demoPlan.items.map((item) => item.path);
  return (
    <aside className="bg-background border-border animate-in fade-in-0 slide-in-from-right-6 hidden w-1/2 shrink-0 flex-col border-l duration-500 md:flex">
      <Tabs value={tab} className="min-h-0 flex-1 gap-0">
        <div className="border-border flex h-13 shrink-0 items-center gap-2 border-b px-3">
          <Button variant="ghost" size="icon-sm" tabIndex={-1}>
            <X />
          </Button>
          <p className="min-w-0 flex-1 truncate text-sm font-medium">{demoPlan.title}</p>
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
          <div className="border-border flex shrink-0 items-center gap-2 border-b px-3 py-2">
            <Button variant="ghost" size="icon-sm" tabIndex={-1}>
              <RefreshCw />
            </Button>
            <p className="text-muted-foreground min-w-0 flex-1 truncate text-xs">
              React app running in your browser
            </p>
          </div>
          <DemoApp checks={checks} />
        </TabsContent>
        <TabsContent value="code" className="flex min-h-0 flex-1">
          <div className="border-border w-44 shrink-0 overflow-hidden border-r p-2">
            {paths.map((path) => (
              <div
                key={path}
                className={cn(
                  "truncate rounded-md px-2 py-1 font-mono text-xs",
                  path === "App.jsx" ? "bg-muted text-foreground" : "text-muted-foreground",
                )}
              >
                {path}
              </div>
            ))}
          </div>
          <CodeView code={demoFiles["App.jsx"]} path="App.jsx" />
        </TabsContent>
      </Tabs>
    </aside>
  );
}

/**
 * An animated copy of the real chat: a chat reply, then a /build.
 * The messages are drawn by the app's own components (MessageBubble, PlanCard, BuildActivity,
 * ArtifactCard, CommandMenu), so a change to the chat shows up here too.
 */
export function ChatDemo() {
  const frameRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const state = useChatDemo(visible);

  // Only play while it is on screen
  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      threshold: 0.25,
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const started = state.messages.length > 0;

  // Keep the newest message in view, like the chat does
  useEffect(() => {
    const scroll = scrollRef.current;
    const content = contentRef.current;
    if (!scroll || !content) return;
    const follow = () => scroll.scrollTo({ top: scroll.scrollHeight, behavior: "smooth" });
    const observer = new ResizeObserver(follow);
    observer.observe(content);
    return () => observer.disconnect();
  }, [started]);

  const last = state.messages[state.messages.length - 1];
  const responding = last?.role === "assistant" && last.status === "working";

  return (
    <div
      ref={frameRef}
      role="img"
      aria-label="Animated example of the Mindrel chat: a question gets an answer, then /build writes a small React app file by file and shows it running."
      className="border-border bg-background pointer-events-none flex h-[700px] w-full overflow-hidden rounded-3xl border shadow-lg select-none"
    >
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
                <div
                  ref={contentRef}
                  className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6"
                >
                  {state.messages.map((message) => (
                    <MessageBubble
                      key={message.id}
                      message={message}
                      openId={state.panel ? BUILD_ID : null}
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

        {state.panel && <DemoPanel tab={state.panel.tab} checks={state.panel.checks} />}
      </div>
    </div>
  );
}
