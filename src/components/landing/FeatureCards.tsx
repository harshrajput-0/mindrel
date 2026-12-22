"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef } from "react";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LivePanel } from "@/components/chat/LivePanel";
import { MessageBubble } from "@/components/chat/MessageBubble";
import { InlineCode } from "@/components/public/InlineCode";
import { SectionHead } from "@/components/public/SectionHead";
import { Wrap } from "@/components/public/Wrap";
import { useCardStack } from "@/hooks/useCardStack";
import { useInView } from "@/hooks/useInView";
import { useReducedMotion, useStepLoop, type LoopStep } from "@/hooks/useStepLoop";
import {
  featureCards,
  featureCardsHead,
  researchDemo,
  searchDemo,
  searchUser,
  voiceRounds,
  type FeatureCardCopy,
} from "@/lib/data/featureCards";
import { baseAssistant } from "@/lib/data/chatDemo";
import type { ChatMessage } from "@/lib/types";
import type { LivePhase } from "@/lib/live";
import { DemoPrompt } from "./DemoPrompt";

const noop = () => {};

// ---------- A small chat window that holds each example ----------

function MiniChat({
  title,
  children,
  input,
  responding,
  inView,
}: {
  title: string;
  children: React.ReactNode;
  input?: string;
  responding?: boolean;
  inView?: React.Ref<HTMLDivElement>;
}) {
  return (
    <div
      ref={inView}
      role="img"
      aria-label={`Animated example of the Mindrel chat: ${title}`}
      className="border-border bg-background pointer-events-none flex h-[540px] min-w-0 flex-col overflow-hidden rounded-2xl border select-none"
    >
      <div className="border-border flex h-11 shrink-0 items-center justify-between border-b px-4">
        <span className="truncate text-sm font-medium">{title}</span>
        <span className="text-muted-foreground bg-muted rounded-pill px-2.5 py-0.5 text-[11px]">
          Example
        </span>
      </div>
      {children}
      {input !== undefined && (
        <div className="shrink-0 px-4 pt-2 pb-4">
          <DemoPrompt input={input} responding={responding} />
        </div>
      )}
    </div>
  );
}

function Messages({ messages }: { messages: ChatMessage[] }) {
  const scroll = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);

  // Keep the newest line in view
  useEffect(() => {
    const outer = scroll.current;
    const inner = content.current;
    if (!outer || !inner) return;
    const observer = new ResizeObserver(() =>
      outer.scrollTo({ top: outer.scrollHeight, behavior: "smooth" }),
    );
    observer.observe(inner);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={scroll} className="min-h-0 flex-1 [scrollbar-width:none] overflow-y-auto">
      <div ref={content} className="mx-auto flex w-full max-w-2xl flex-col gap-5 px-4 py-5">
        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} openId={null} onOpenArtifact={noop} />
        ))}
      </div>
    </div>
  );
}

// ---------- 1. Chat with search ----------

interface ChatLoop {
  input: string;
  messages: ChatMessage[];
}
const CHAT_START: ChatLoop = { input: "", messages: [] };

const searchScript: LoopStep<ChatLoop>[] = (() => {
  const steps: LoopStep<ChatLoop>[] = [[800, (s) => s]];
  const q = searchDemo.question;
  [...q].forEach((_, i) =>
    steps.push([40 + (i % 5 === 0 ? 25 : 0), (s) => ({ ...s, input: q.slice(0, i + 1) })]),
  );
  const patch = (patch: Partial<ChatMessage>) => (s: ChatLoop) => ({
    ...s,
    messages: s.messages.map((m) => (m.id === "sa" ? { ...m, ...patch } : m)),
  });
  steps.push([
    500,
    (s) => ({
      input: "",
      messages: [
        searchUser(q),
        baseAssistant("sa", { kind: "chat", status: "working", modelId: "gemini-flash-lite" }),
        ...s.messages.slice(2),
      ],
    }),
  ]);
  steps.push([900, patch({ searchQuery: searchDemo.query, searchKind: "search" })]);
  let text = "";
  searchDemo.answer.split(/(?<=\s)/).forEach((word, i) => {
    text += word;
    const soFar = text;
    steps.push([i === 0 ? 1800 : 50, patch({ content: soFar })]);
  });
  steps.push([300, patch({ status: "done", sources: searchDemo.sources })]);
  steps.push([5000, (s) => s]);
  return steps;
})();

function SearchVisual() {
  const { ref, inView } = useInView<HTMLDivElement>();
  const state = useStepLoop(searchScript, CHAT_START, inView);
  const last = state.messages[state.messages.length - 1];
  return (
    <MiniChat
      inView={ref}
      title="Chat with web search"
      input={state.input}
      responding={last?.status === "working"}
    >
      <Messages messages={state.messages} />
    </MiniChat>
  );
}

// ---------- 2. Voice conversation ----------

interface VoiceLoop {
  round: number;
  phase: LivePhase;
  words: string; // what is being said (you, then the reply)
}
const VOICE_START: VoiceLoop = { round: 0, phase: "listening", words: "" };

const voiceScript: LoopStep<VoiceLoop>[] = (() => {
  const steps: LoopStep<VoiceLoop>[] = [];
  voiceRounds.forEach((r, round) => {
    steps.push([round === 0 ? 900 : 500, () => ({ round, phase: "listening", words: "" })]);
    const said = r.said.split(" ");
    said.forEach((_, i) =>
      steps.push([
        230,
        (s) => ({ ...s, phase: "listening", words: said.slice(0, i + 1).join(" ") }),
      ]),
    );
    steps.push([500, (s) => ({ ...s, phase: "thinking" })]);
    steps.push([1300, (s) => ({ ...s, phase: "speaking", words: r.reply })]);
    steps.push([2600, (s) => s]);
  });
  return steps;
})();

function VoiceVisual() {
  const { ref, inView } = useInView<HTMLDivElement>();
  const state = useStepLoop(voiceScript, VOICE_START, inView);
  const reduced = useReducedMotion();
  const phaseRef = useRef<LivePhase>("listening");

  useEffect(() => {
    phaseRef.current = state.phase;
  }, [state.phase]);

  // How loud it is right now. Listening and speaking move, thinking is still.
  const getLevel = useCallback(() => {
    if (phaseRef.current === "thinking") return 0;
    const t = performance.now() / 1000;
    return 0.35 + 0.3 * Math.abs(Math.sin(t * 5.1)) * Math.abs(Math.sin(t * 1.7 + 1));
  }, []);

  const round = voiceRounds[state.round] ?? voiceRounds[0];
  return (
    <MiniChat inView={ref} title="Live conversation">
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
        <p className="text-muted-foreground max-w-md text-sm">
          {state.phase === "speaking" ? "" : "You: "}
          {state.words ? (
            <span className="text-foreground">{`“${state.words}”`}</span>
          ) : (
            <span>…</span>
          )}
        </p>
      </div>
      <div className="shrink-0 px-6 pb-6">
        <div className="mx-auto max-w-md">
          <LivePanel
            kind={round.kind}
            status="live"
            phase={reduced ? "listening" : state.phase}
            muted={false}
            getLevel={getLevel}
            onToggleMute={noop}
            onEnd={noop}
          />
        </div>
      </div>
    </MiniChat>
  );
}

// ---------- 3. /research ----------

const researchText = `/research ${researchDemo.query}`;
const researchScript: LoopStep<ChatLoop>[] = (() => {
  const steps: LoopStep<ChatLoop>[] = [[800, (s) => s]];
  [...researchText].forEach((_, i) =>
    steps.push([
      45 + (i % 5 === 0 ? 25 : 0),
      (s) => ({ ...s, input: researchText.slice(0, i + 1) }),
    ]),
  );
  steps.push([
    600,
    () => ({
      input: "",
      messages: [
        searchUser(researchText),
        baseAssistant("ra", { kind: "research", status: "working", modelId: "gemini-flash-lite" }),
      ],
    }),
  ]);
  steps.push([
    1700,
    (s) => ({
      ...s,
      messages: s.messages.map((m) =>
        m.id === "ra"
          ? {
              ...m,
              status: "done" as const,
              research: {
                query: researchDemo.query,
                results: researchDemo.results,
                ms: 1200,
                cost: null,
              },
            }
          : m,
      ),
    }),
  ]);
  steps.push([6500, (s) => s]);
  return steps;
})();

function ResearchVisual() {
  const { ref, inView } = useInView<HTMLDivElement>();
  const state = useStepLoop(researchScript, CHAT_START, inView);
  const last = state.messages[state.messages.length - 1];
  return (
    <MiniChat
      inView={ref}
      title="/research"
      input={state.input}
      responding={last?.status === "working"}
    >
      <Messages messages={state.messages} />
    </MiniChat>
  );
}

const visuals: Record<string, React.ReactNode> = {
  search: <SearchVisual />,
  voice: <VoiceVisual />,
  research: <ResearchVisual />,
};

// ---------- The stacked cards ----------

function Card({
  card,
  index,
  setRef,
}: {
  card: FeatureCardCopy;
  index: number;
  setRef: (el: HTMLElement | null) => void;
}) {
  return (
    <article
      ref={setRef}
      // Each card sticks a little lower than the one before, so the edges of earlier cards show.
      // --stack (0 to 1) is set while scrolling: the covered card shrinks and darkens a little.
      style={{
        top: `calc(6.5rem + ${index * 1.25}rem)`,
        transform: "scale(calc(1 - var(--stack, 0) * 0.05))",
        filter: "brightness(calc(1 - var(--stack, 0) * 0.07))",
        transformOrigin: "top center",
      }}
      className="border-border bg-card grid gap-10 rounded-3xl border p-8 shadow-lg will-change-transform lg:sticky lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-16 lg:p-12"
    >
      <div>
        <p className="text-signal mb-3.5 text-[13px] font-semibold tracking-[0.08em] uppercase">
          {card.step}
        </p>
        <h3 className="font-heading max-w-[20ch] text-[clamp(1.7rem,2.5vw,2.4rem)] leading-tight font-semibold">
          {card.title}
        </h3>
        <p className="text-muted-foreground mt-4 max-w-[52ch] text-[17px] leading-relaxed">
          <InlineCode text={card.description} />
        </p>
        <ul className="mt-6 flex flex-col gap-2.5">
          {card.points.map((point) => (
            <li key={point} className="flex items-start gap-3 text-[15px]">
              <span className="bg-signal-soft text-signal mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full">
                <Check className="size-3" strokeWidth={3} />
              </span>
              {point}
            </li>
          ))}
        </ul>
        <Button asChild variant="outline" className="mt-8 h-11 rounded-xl px-5">
          <Link href={card.actionHref}>
            {card.actionLabel} <ArrowRight className="size-4" />
          </Link>
        </Button>
      </div>
      {visuals[card.id]}
    </article>
  );
}

export function FeatureCards() {
  const reduced = useReducedMotion();
  const setRef = useCardStack(featureCards.length, !reduced);

  return (
    <section className="pt-28 lg:pt-36">
      <Wrap>
        <SectionHead {...featureCardsHead} />
        <div className="flex flex-col gap-10 lg:gap-[18vh]">
          {featureCards.map((card, i) => (
            <Card key={card.id} card={card} index={i} setRef={setRef(i)} />
          ))}
        </div>
      </Wrap>
    </section>
  );
}
