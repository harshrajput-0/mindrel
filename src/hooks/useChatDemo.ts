"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import type { BuildStep, ChatMessage } from "@/lib/types";
import {
  baseAssistant,
  demoBuildPrompt,
  demoBuildSummary,
  demoChatAnswer,
  demoChatQuestion,
  demoFiles,
  demoPlan,
  demoSeconds,
  planView,
  writingStep,
} from "@/lib/data/chatDemo";

// The animated chat on the landing page. It plays a script: a normal chat message, then a /build.
// Every step is (wait this long, then change the state). The UI only draws the state.

export interface DemoState {
  messages: ChatMessage[];
  title: string; // chat title in the header ("New chat" until the first message is saved)
  input: string;
  menuOpen: boolean; // the "/" menu
  menuIndex: number;
  panel: null | { tab: "preview" | "code"; checks: number };
}

const EMPTY: DemoState = {
  messages: [],
  title: "New chat",
  input: "",
  menuOpen: false,
  menuIndex: 0,
  panel: null,
};

type Step = [wait: number, change: (s: DemoState) => DemoState];

const USER1 = "u1";
const BOT1 = "a1";
const USER2 = "u2";
export const BUILD_ID = "a2";

const patchBot = (id: string, patch: Partial<ChatMessage>) => (s: DemoState) => ({
  ...s,
  messages: s.messages.map((m) => (m.id === id ? { ...m, ...patch } : m)),
});

// Types `text` into the box one letter at a time, after `prefix` (e.g. "/build ")
const typeText = (text: string, prefix = ""): Step[] =>
  [...text].map((_, i): Step => [
    45 + (i % 5 === 0 ? 30 : 0),
    (s) => ({ ...s, input: prefix + text.slice(0, i + 1) }),
  ]);

function buildScript(): Step[] {
  const script: Step[] = [];
  const add = (...steps: Step[]) => script.push(...steps);

  // ---- 1. A normal chat message ----
  add([900, (s) => s]);
  add(...typeText(demoChatQuestion));
  add([
    600,
    (s) => ({
      ...s,
      input: "",
      title: "Habit streaks",
      messages: [
        { id: USER1, role: "user", content: demoChatQuestion, createdAt: 0 },
        baseAssistant(BOT1, { kind: "chat", status: "working", modelId: "gemini-flash-lite" }),
      ],
    }),
  ]);
  // "Thinking..." with the comet loader, then the answer streams in
  const words = demoChatAnswer.split(/(?<=\s)/);
  let text = "";
  words.forEach((word, i) => {
    text += word;
    const soFar = text;
    add([
      i === 0 ? 2200 : 55,
      patchBot(BOT1, { content: soFar, ...(i === 0 ? { thoughtSeconds: 2 } : {}) }),
    ]);
  });
  add([300, patchBot(BOT1, { status: "done" })]);

  // ---- 2. /build ----
  add([1800, (s) => ({ ...s, input: "/", menuOpen: true, menuIndex: 0 })]);
  add([900, (s) => ({ ...s, menuIndex: 1 })]); // Build an app
  add([800, (s) => ({ ...s, menuOpen: false, input: "/build " })]);
  add(...typeText(demoBuildPrompt, "/build "));
  add([
    900,
    (s) => ({
      ...s,
      input: "",
      messages: [
        ...s.messages,
        { id: USER2, role: "user", content: `/build ${demoBuildPrompt}`, createdAt: 0 },
        baseAssistant(BUILD_ID, {
          kind: "build",
          status: "working",
          projectKind: "react",
          modelId: "gemini-4-hydrogen",
          steps: [],
        }),
      ],
    }),
  ]);

  // Planning, then one file at a time. The plan card ticks as each file is saved.
  const planning = { id: 1, label: "Planning the build", detail: null };
  add([700, patchBot(BUILD_ID, { steps: [{ ...planning, status: "running" }] })]);
  add([1500, patchBot(BUILD_ID, { steps: [{ ...planning, status: "done" }], plan: planView(0) })]);

  const doneSteps: BuildStep[] = [{ ...planning, status: "done" }];
  demoPlan.items.forEach((item, i) => {
    const running = [...doneSteps, writingStep(i + 2, item.path, "running")];
    add([800, patchBot(BUILD_ID, { steps: running, plan: planView(i) })]);
    doneSteps.push(writingStep(i + 2, item.path, "done"));
    add([1300, patchBot(BUILD_ID, { steps: [...doneSteps], plan: planView(i + 1) })]);
  });

  // Finished: the steps close ("Built in 41s"), the card appears, the summary is written
  const paths = demoPlan.items.map((p) => p.path);
  add([
    700,
    patchBot(BUILD_ID, {
      status: "done",
      buildSeconds: demoSeconds,
      content: demoBuildSummary,
      artifact: {
        runId: "demo",
        kind: "react",
        title: demoPlan.title,
        files: Object.fromEntries(paths.map((p) => [p, demoFiles[p] ?? ""])),
        liveStatus: "idle",
        liveUrl: null,
        liveError: null,
        liveSteps: [],
        canManage: true,
        incomplete: false,
        canContinue: false,
        progress: null,
      },
    }),
  ]);

  // The panel opens (as if the card was clicked), the app is used, then the code tab
  add([1600, (s) => ({ ...s, panel: { tab: "preview", checks: 0 } })]);
  for (let i = 1; i <= 3; i++) {
    add([i === 1 ? 1800 : 900, (s) => ({ ...s, panel: { tab: "preview", checks: i } })]);
  }
  add([1800, (s) => ({ ...s, panel: { tab: "code", checks: 3 } })]);
  add([4200, (s) => s]);
  return script;
}

const SCRIPT = buildScript();

/** The last frame, for people who ask for less motion */
export function finalDemoState(): DemoState {
  return SCRIPT.reduce((s, [, change]) => change(s), EMPTY);
}

const subscribeMotion = (onChange: () => void) => {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

export function useChatDemo(active: boolean) {
  const [state, setState] = useState<DemoState>(EMPTY);
  const reduced = useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
  const [lap, setLap] = useState(0);

  useEffect(() => {
    if (!active || reduced) return;
    let index = 0;
    let timer: ReturnType<typeof setTimeout>;
    const next = () => {
      const step = SCRIPT[index];
      if (!step) {
        // Start over
        setState(EMPTY);
        setLap((n) => n + 1);
        return;
      }
      timer = setTimeout(() => {
        setState(step[1]);
        index += 1;
        next();
      }, step[0]);
    };
    next();
    return () => clearTimeout(timer);
  }, [active, reduced, lap]);

  return reduced ? finalDemoState() : state;
}
