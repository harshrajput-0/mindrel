"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import {
  AudioLines,
  Check,
  ChevronLeft,
  ChevronRight,
  Code,
  Download,
  Eye,
  Globe,
  Maximize2,
  Plus,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Logo } from "@/components/icons/Logo";
import { demoFiles, demoHabits, demoPlan } from "@/lib/data/chatDemo";
import { cn } from "@/lib/utils";
import { DemoPrompt } from "./DemoPrompt";

// Syntax highlighting is only needed once the Code tab shows
const CodeView = dynamic(() => import("@/components/chat/CodeView").then((m) => m.CodeView), {
  ssr: false,
});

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
    <aside className="bg-background border-border animate-in fade-in-0 slide-in-from-right-6 flex w-full shrink-0 flex-col duration-500 md:w-1/2 md:border-l">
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

// ---- The scenes ----
const SCENES = [
  { id: "build", label: "Build", title: "Habit tracker" },
  { id: "chat", label: "Chat", title: "React Server Components" },
  { id: "research", label: "Research", title: "Solid-state batteries" },
  { id: "talk", label: "Talk", title: "Voice" },
] as const;

const bubble = "bg-muted ml-auto w-fit rounded-2xl px-4 py-2 text-sm";
const done = "text-muted-foreground flex items-center gap-2 text-sm";

// The finished build. Nothing moves here: this is what you get.
function BuildScene() {
  return (
    <>
      <p className={bubble}>/build a habit tracker</p>
      <p className={done}>
        <Check className="size-4" /> Built your app
      </p>
      <p className="text-sm leading-relaxed">
        Your habit tracker is ready. Tick off habits, keep streaks going and add new ones.
      </p>
      <div className="border-border flex items-center gap-3 rounded-xl border p-3">
        <Code className="size-5" />
        <div>
          <p className="text-sm font-medium">{demoPlan.title}</p>
          <p className="text-muted-foreground text-xs">React app · {demoPlan.items.length} files</p>
        </div>
      </div>
    </>
  );
}

function ChatScene() {
  return (
    <>
      <p className={bubble}>What are the trade-offs of React Server Components?</p>
      <div className={done}>
        <Globe className="size-4" /> Searched the web
      </div>
      <div className="text-sm leading-relaxed">
        They send less JavaScript to the browser and can read data right on the server. The cost: no
        state or event handlers in them, and a clear line to keep between server and client.
      </div>
      <div className="flex flex-wrap gap-2">
        {["react.dev", "nextjs.org"].map((site) => (
          <span key={site} className="border-border rounded-full border px-3 py-1 text-xs">
            {site}
          </span>
        ))}
      </div>
    </>
  );
}

function ResearchScene() {
  const results = [
    ["How solid-state batteries work", "Overview of the design and materials"],
    ["What still holds back mass production", "Cost, cracking and manufacturing"],
    ["Where carmakers say they stand", "Announced plans and timelines"],
  ];
  return (
    <>
      <p className={bubble}>/research solid-state batteries</p>
      <div className={done}>
        <Search className="size-4" /> Found sources on the web
      </div>
      {results.map(([title, text]) => (
        <div key={title} className="border-border rounded-xl border p-3">
          <p className="text-sm font-medium">{title}</p>
          <p className="text-muted-foreground text-xs">{text}</p>
        </div>
      ))}
    </>
  );
}

function TalkScene() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-8 text-center">
      <div className="bg-signal/15 flex size-36 items-center justify-center rounded-full">
        <div className="bg-signal text-signal-foreground flex size-20 items-center justify-center rounded-full">
          <AudioLines className="size-8" />
        </div>
      </div>
      <div className="text-muted-foreground text-sm">“Help me plan my study week.”</div>
      <div className="max-w-sm text-lg">“Sure. Which subject is worrying you most?”</div>
    </div>
  );
}

const VIEWS = { build: BuildScene, chat: ChatScene, research: ResearchScene, talk: TalkScene };

/** The preview under the hero: the finished app first, then short scenes of the other modes. */
export function ChatDemo() {
  const [index, setIndex] = useState(0);
  // Goes round: after the last screen comes the first
  const go = (step: number) => setIndex((i) => (i + step + SCENES.length) % SCENES.length);
  const scene = SCENES[index];
  const View = VIEWS[scene.id];
  const build = scene.id === "build";

  return (
    <div>
      {/* A picture of the app: nothing inside can be clicked or focused */}
      <div
        inert
        role="img"
        aria-label={`Example of Mindrel: ${scene.label}`}
        className="border-border bg-background flex h-140 w-full overflow-hidden rounded-3xl border shadow-lg select-none md:h-160"
      >
        <DemoSidebar title={scene.title} started />
        <div key={scene.id} className="flex min-w-0 flex-1">
          <div className={cn("min-w-0 flex-1 flex-col", build ? "hidden md:flex" : "flex")}>
            <header className="border-border flex h-13 shrink-0 items-center border-b px-3">
              <p className="truncate text-sm font-medium">{scene.title}</p>
            </header>
            <div className="mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col gap-5 overflow-hidden px-4 py-6">
              <View />
            </div>
            {scene.id !== "talk" && (
              <div className="mx-auto w-full max-w-3xl px-4 pb-4">
                <DemoPrompt input="" />
              </div>
            )}
          </div>
          {build && <DemoPanel tab="preview" checks={2} />}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-center gap-2">
        <Button
          variant="outline"
          size="icon"
          className="rounded-full"
          aria-label="Previous screen"
          onClick={() => go(-1)}
        >
          <ChevronLeft />
        </Button>
        {SCENES.map(({ id, label }, i) => (
          <button
            key={id}
            type="button"
            aria-label={`Show ${label}`}
            aria-current={i === index}
            onClick={() => setIndex(i)}
            className="group cursor-pointer p-2" // padding makes the dot easy to tap
          >
            <span
              className={cn(
                "block h-2 rounded-full",
                i === index
                  ? "bg-primary w-6"
                  : "bg-muted-foreground/30 group-hover:bg-muted-foreground/60 w-2",
              )}
            />
          </button>
        ))}
        <Button
          variant="outline"
          size="icon"
          className="rounded-full"
          aria-label="Next screen"
          onClick={() => go(1)}
        >
          <ChevronRight />
        </Button>
      </div>
    </div>
  );
}
