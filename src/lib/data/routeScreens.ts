import type { BuildStep, ChatArtifact, ChatMessage } from "@/lib/types";
import type { PlanView } from "@/lib/project";
import type { FrameState } from "@/components/landing/ChatFrame";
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
} from "./chatDemo";

// The screens shown under the hero. Each one is a finished moment from a real route of the app,
// made from example data shaped like the app's own (ChatMessage, ChatArtifact, PlanView).

export interface RouteScreen {
  id: "start" | "build" | "backend" | "share";
  label: string;
  /** The address of the page this screen is a copy of */
  path: string;
  caption: string;
}

export const routeScreens: RouteScreen[] = [
  {
    id: "start",
    label: "Start",
    path: "/chat",
    caption: "Type / in the chat box to switch between chatting, building and researching.",
  },
  {
    id: "build",
    label: "Build",
    path: "/chat/…",
    caption: "A build writes your files one by one, and a React app previews in your browser.",
  },
  {
    id: "backend",
    label: "Backend",
    path: "/chat/…",
    caption: "Express backends come as a .zip, with the exact steps to run them.",
  },
  {
    id: "share",
    label: "Shared chat",
    path: "/share/…",
    caption: "Share any chat as a read-only link. People who open it can start their own.",
  },
];

export const screensNote = "Example screens. The text and files are made up.";

const user = (id: string, content: string): ChatMessage => ({
  id,
  role: "user",
  content,
  createdAt: 0,
});

const doneSteps = (paths: string[], extra: string[] = []): BuildStep[] => [
  { id: 1, label: "Planning the build", detail: null, status: "done" },
  ...paths.map((p, i) => writingStep(i + 2, p, "done")),
  ...extra.map((label, i) => ({
    id: paths.length + i + 2,
    label,
    detail: null,
    status: "done" as const,
  })),
];

const artifactBase: Omit<ChatArtifact, "kind" | "title" | "files"> = {
  runId: "example",
  liveStatus: "idle",
  liveUrl: null,
  liveError: null,
  liveSteps: [],
  canManage: true,
  incomplete: false,
  canContinue: false,
  progress: null,
};

// ---- 1. /chat: nothing sent yet, the "/" menu is open on "Build an app" ----
export const startScreen: FrameState = {
  messages: [],
  title: "New chat",
  input: "/",
  menuOpen: true,
  menuIndex: 1,
  openId: null,
  panel: null,
};

// ---- 2. A finished React build, with the app running in the panel ----
const buildArtifact: ChatArtifact = {
  ...artifactBase,
  kind: "react",
  title: demoPlan.title,
  files: Object.fromEntries(demoPlan.items.map((item) => [item.path, demoFiles[item.path] ?? ""])),
};

export const buildScreen: FrameState = {
  title: "Habit tracker",
  input: "",
  menuOpen: false,
  menuIndex: 0,
  openId: "build",
  messages: [
    user("u", `/build ${demoBuildPrompt}`),
    baseAssistant("build", {
      kind: "build",
      status: "done",
      projectKind: "react",
      modelId: "gemini-4-hydrogen",
      buildSeconds: demoSeconds,
      steps: doneSteps(demoPlan.items.map((item) => item.path)),
      plan: planView(demoPlan.items.length),
      content: demoBuildSummary,
      artifact: buildArtifact,
    }),
  ],
  panel: { tab: "preview", checks: 3, artifact: buildArtifact },
};

// ---- 3. A finished Express backend: not run here, so the panel shows how to run it ----
const backendPlan = {
  title: "Notes API",
  items: [
    { path: "server.js", purpose: "Starts the server and sets up the routes" },
    { path: "routes/notes.js", purpose: "List, add, edit and delete notes" },
    { path: "package.json", purpose: "Dependencies and the start script" },
    { path: ".env.example", purpose: "Settings to copy into .env" },
    { path: "README.md", purpose: "Endpoints and example requests" },
  ],
};

const backendPlanView: PlanView = {
  title: backendPlan.title,
  items: backendPlan.items.map((item) => ({ ...item, done: true })),
  done: backendPlan.items.length,
  total: backendPlan.items.length,
};

const backendArtifact: ChatArtifact = {
  ...artifactBase,
  kind: "express",
  title: backendPlan.title,
  files: {
    "server.js": `const express = require("express");
const notes = require("./routes/notes");

const app = express();
app.use(express.json());
app.use("/notes", notes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Notes API on port " + PORT));
`,
    "routes/notes.js": "",
    "package.json": "",
    ".env.example": "",
    "README.md": "",
  },
};

export const backendScreen: FrameState = {
  title: "Notes API",
  input: "",
  menuOpen: false,
  menuIndex: 0,
  openId: "backend",
  messages: [
    user("u", "/build a REST API for notes in Express"),
    baseAssistant("backend", {
      kind: "build",
      status: "done",
      projectKind: "express",
      modelId: "gemini-4-hydrogen",
      buildSeconds: 34,
      steps: doneSteps(
        backendPlan.items.map((item) => item.path),
        ["Checking syntax"],
      ),
      plan: backendPlanView,
      content:
        "I built a small notes API with Express. You can list, add, edit and delete notes, and they are kept in memory.\n\nIt isn't run here. Download the files and follow the steps on the right.",
      artifact: backendArtifact,
    }),
  ],
  panel: { tab: "preview", checks: 0, artifact: backendArtifact },
};

// ---- 4. /share/[token]: a read-only chat ----
export const sharedTitle = "Habit streaks";
export const sharedMessages: ChatMessage[] = [
  user("u", demoChatQuestion),
  baseAssistant("a", {
    kind: "chat",
    status: "done",
    modelId: "gemini-flash-lite",
    content: demoChatAnswer,
  }),
];
