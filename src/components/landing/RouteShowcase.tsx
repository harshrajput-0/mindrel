"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { MessageList } from "@/components/chat/MessageList";
import { Button } from "@/components/ui/button";
import {
  backendScreen,
  buildScreen,
  routeScreens,
  screensNote,
  sharedMessages,
  sharedTitle,
  startScreen,
  type RouteScreen,
} from "@/lib/data/routeScreens";
import { cn } from "@/lib/utils";
import { ChatFrame } from "./ChatFrame";

const AUTO_SWITCH_MS = 5000; // 5 seconds

/** The read-only page at /share/[token]: a header and the messages, nothing else. */
function SharedFrame() {
  return (
    <div className="bg-background pointer-events-none flex h-full flex-col select-none">
      <header className="border-border flex h-13 shrink-0 items-center justify-between border-b px-4">
        <h1 className="min-w-0 truncate text-sm font-medium">{sharedTitle}</h1>
        <span className="text-sm underline">Start your own chat</span>
      </header>
      <MessageList messages={sharedMessages} />
    </div>
  );
}

function Screen({ id }: { id: RouteScreen["id"] }) {
  switch (id) {
    case "start":
      return <ChatFrame state={startScreen} />;
    case "build":
      return <ChatFrame state={buildScreen} />;
    case "backend":
      return <ChatFrame state={backendScreen} />;
    case "share":
      return <SharedFrame />;
  }
}

/** Finished screens from different routes of the app, as a carousel: arrows, dots or a timer move it. */
export function RouteShowcase() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  // Moves to the next screen after a delay. Any screen change restarts the timer.
  useEffect(() => {
    if (paused) return;
    // Don't auto-switch for people who turned off animations
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = setTimeout(() => {
      setActive((n) => (n + 1) % routeScreens.length);
    }, AUTO_SWITCH_MS);

    return () => clearTimeout(timer);
  }, [active, paused]);

  // Goes round: after the last screen comes the first
  const go = (step: number) =>
    setActive((n) => (n + step + routeScreens.length) % routeScreens.length);

  const current = routeScreens[active];

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Screens of the app"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="border-border bg-background flex h-[720px] flex-col overflow-hidden rounded-3xl border shadow-lg">
        <div className="border-border bg-muted/50 flex h-10 shrink-0 items-center gap-3 border-b px-4">
          <span className="flex gap-1.5" aria-hidden>
            <span className="size-2.5 rounded-full bg-red-500" />
            <span className="size-2.5 rounded-full bg-yellow-400" />
            <span className="size-2.5 rounded-full bg-green-500" />
          </span>
          <span className="bg-background text-muted-foreground rounded-md px-3 py-0.5 font-mono text-xs">
            {current.path}
          </span>
        </div>

        {/* A picture of the app: nothing inside can be clicked or focused */}
        <div className="min-h-0 flex-1" role="img" aria-label={current.caption} inert>
          {/* The new key restarts the fade each time the screen changes */}
          <div
            key={current.id}
            className="motion-safe:animate-in motion-safe:fade-in-0 h-full duration-500"
          >
            <Screen id={current.id} />
          </div>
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

        {routeScreens.map((screen, i) => (
          <button
            key={screen.id}
            type="button"
            aria-label={`Show ${screen.label}`}
            aria-current={i === active}
            onClick={() => setActive(i)}
            className="cursor-pointer p-2" // padding makes the dot easy to tap
          >
            <span
              className={cn(
                "block h-2 rounded-full",
                i === active ? "bg-primary w-6" : "bg-muted-foreground/30 w-2",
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

      <p
        aria-live={paused ? "polite" : "off"}
        className="text-muted-foreground mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 text-[14px]"
      >
        <span>{current.caption}</span>
        <span className="text-[12.5px]">{screensNote}</span>
      </p>
    </div>
  );
}