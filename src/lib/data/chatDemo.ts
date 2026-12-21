import type { BuildStep, ChatMessage } from "@/lib/types";
import type { PlanView } from "@/lib/project";

// Scripted content for the animated chat on the landing page (see hooks/useChatDemo.ts).
// Everything here is shaped like real app data (ChatMessage, BuildStep, PlanView),
// so the demo draws the same components the chat does.

export const demoChatQuestion = "How do streaks help people stick to habits?";

export const demoChatAnswer = `Streaks work because they turn a goal into a **game you don't want to lose**.

- **Visible progress.** Every checked day is proof you can see.
- **Loss aversion.** Breaking a 12-day run feels worse than missing a single day.
- **Low effort.** One small action a day beats a big plan.

The trick is to keep the daily action tiny, so one bad day doesn't end the streak.`;

export const demoBuildPrompt = "a habit tracker in React";

export const demoBuildSummary = `I built a small habit tracker. You can add habits, check them off each day, and each one keeps its own streak.

It runs in your browser, with state kept in React.`;

// Same shape the agent saves: paths from the React prompt (App.jsx at the root), one line of purpose each
export const demoPlan = {
  title: "Habit tracker",
  items: [
    { path: "App.jsx", purpose: "Page layout and the list of habits" },
    { path: "components/HabitCard.jsx", purpose: "One habit with a check-in button" },
    { path: "components/StreakBadge.jsx", purpose: "Shows how many days in a row" },
    { path: "components/AddHabit.jsx", purpose: "Input to add a new habit" },
  ],
};

export function planView(done: number): PlanView {
  return {
    title: demoPlan.title,
    items: demoPlan.items.map((item, i) => ({ ...item, done: i < done })),
    done,
    total: demoPlan.items.length,
  };
}

export const demoFiles: Record<string, string> = {
  "App.jsx": `import { useState } from "react";
import HabitCard from "./components/HabitCard";
import AddHabit from "./components/AddHabit";

const START = [
  { id: 1, name: "Read 20 pages", streak: 6, done: false },
  { id: 2, name: "Stretch for 10 minutes", streak: 3, done: false },
  { id: 3, name: "Drink 2 litres of water", streak: 11, done: false },
];

export default function App() {
  const [habits, setHabits] = useState(START);

  const checkIn = (id) =>
    setHabits((list) =>
      list.map((h) =>
        h.id === id && !h.done ? { ...h, done: true, streak: h.streak + 1 } : h
      )
    );

  const add = (name) =>
    setHabits((list) => [...list, { id: Date.now(), name, streak: 0, done: false }]);

  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="mb-4 text-2xl font-semibold">Habit tracker</h1>
      <div className="space-y-3">
        {habits.map((h) => (
          <HabitCard key={h.id} habit={h} onCheckIn={() => checkIn(h.id)} />
        ))}
      </div>
      <AddHabit onAdd={add} />
    </main>
  );
}
`,
  "components/HabitCard.jsx": "",
  "components/StreakBadge.jsx": "",
  "components/AddHabit.jsx": "",
};

export const demoHabits = [
  { name: "Read 20 pages", streak: 6 },
  { name: "Stretch for 10 minutes", streak: 3 },
  { name: "Drink 2 litres of water", streak: 11 },
];

// A short snippet that shows when a step is opened, like the real "Writing ..." rows
const detail = (path: string) => `// ${path}`;

export function writingStep(id: number, path: string, status: BuildStep["status"]): BuildStep {
  return { id, label: `Writing ${path}`, detail: detail(path), status };
}

export const demoSeconds = 41;

export function baseAssistant(id: string, patch: Partial<ChatMessage>): ChatMessage {
  return { id, role: "assistant", content: "", createdAt: 0, ...patch };
}
