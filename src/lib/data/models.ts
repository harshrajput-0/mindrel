// For storing model data
// Used for frontend dropdown
//
// "tasks" says where the user can pick the model:
//   chat   = normal conversation (the dropdown's "Chat" section)
//   coding = building apps with /build (the dropdown's "Coding" section)
// The voice models (live talking and transcribing) are NOT here:
// they are picked automatically, see voice-models.ts.

import type { FileKind, InputKind } from "@/lib/attachments";

export type ModelTask = "chat" | "coding";

// Which files a model can read (text and code files work with every model)
const NO_FILES = [] as const satisfies readonly InputKind[];
const MEDIA_FILES = ["image", "audio", "video", "pdf"] as const satisfies readonly InputKind[];
const ALL_FILES = [...MEDIA_FILES, "office"] as const satisfies readonly InputKind[];

export const MODELS = {
  "gpt-oss-120b": {
    label: "GPT-OSS 120B",
    provider: "groq",
    model: "openai/gpt-oss-120b",
    tasks: ["chat", "coding"],
    inputs: NO_FILES,
  },
  "llama-3.3-70b": {
    label: "Llama 3.3 70B",
    provider: "openrouter",
    model: "meta-llama/llama-3.3-70b-instruct",
    tasks: ["chat", "coding"],
    inputs: NO_FILES,
  },
  "gemini-flash-lite": {
    label: "Gemini Flash Lite",
    provider: "gemini",
    model: "gemini-flash-lite-latest",
    tasks: ["chat", "coding"],
    inputs: MEDIA_FILES,
  },
  // Gemini free models for chat (text, image, video, audio, PDF) and coding.
  // Gemini 4 Hydrogen is also the one that understands Word / Office files.
  "gemini-4-hydrogen": {
    label: "Gemini 4 Hydrogen",
    provider: "gemini",
    model: "gemini-4-hydrogen",
    tasks: ["chat", "coding"],
    inputs: ALL_FILES,
  },
  "gemini-3-flash-preview": {
    label: "Gemini 3 Flash (Preview)",
    provider: "gemini",
    model: "gemini-3-flash-preview",
    tasks: ["chat", "coding"],
    inputs: MEDIA_FILES,
  },
  // THESE MODELS EXPERIENCE HIGH TRAFIC
  // "gemini-3.8-flash": {
  //   label: "Gemini 3.8 Flash",
  //   provider: "gemini",
  //   model: "gemini-3.8-flash",
  //   tasks: ["chat", "coding"],
  // },
  // "gemini-3.6-flash": {
  //   label: "Gemini 3.6 Flash",
  //   provider: "gemini",
  //   model: "gemini-3.6-flash",
  //   tasks: ["chat", "coding"],
  // },
  "gemini-3.5-flash-lite": {
    label: "Gemini 3.5 Flash-Lite",
    provider: "gemini",
    model: "gemini-3.5-flash-lite",
    tasks: ["chat", "coding"],
    inputs: MEDIA_FILES,
  },
  "gemini-3.1-flash-lite": {
    label: "Gemini 3.1 Flash-Lite",
    provider: "gemini",
    model: "gemini-3.1-flash-lite",
    tasks: ["chat", "coding"],
    inputs: MEDIA_FILES,
  },
  "ernie-5.5-flash": {
    label: "ERNIE 5.5 Flash (Preview)",
    provider: "openrouter",
    model: "baidu/ernie-5.5-flash-preview:free",
    tasks: ["chat", "coding"],
    inputs: NO_FILES,
  },
  "nemotron-3-ultra": {
    label: "Nemotron 3 Ultra",
    provider: "openrouter",
    model: "nvidia/nemotron-3-ultra-550b-a55b:free",
    tasks: ["chat", "coding"],
    inputs: NO_FILES,
  },
} as const;

export type ModelId = keyof typeof MODELS;

// Both start on the model that already works for you.
// Once the "Check model IDs" button on /test/model shows the new Gemini models are real,
// you can change these two lines (for example to "gemini-3-flash-preview" for chat
// and "gemini-4-hydrogen" for coding).
export const DEFAULT_MODEL_ID: ModelId = "gemini-flash-lite";
export const DEFAULT_CHAT_MODEL_ID: ModelId = DEFAULT_MODEL_ID;
export const DEFAULT_CODING_MODEL_ID: ModelId = DEFAULT_MODEL_ID;

export const MODEL_OPTIONS = Object.entries(MODELS).map(([id, m]) => ({
  id: id as ModelId,
  label: m.label,
  provider: m.provider,
  tasks: m.tasks as readonly ModelTask[],
}));

// The lists shown in the dropdown
export const CHAT_MODEL_OPTIONS = MODEL_OPTIONS.filter((m) => m.tasks.includes("chat"));
export const CODING_MODEL_OPTIONS = MODEL_OPTIONS.filter((m) => m.tasks.includes("coding"));

// Can this model read this kind of file?
export function modelAccepts(id: ModelId, kind: FileKind): boolean {
  if (kind === "text") return true; // text files are pasted into the message
  return (MODELS[id].inputs as readonly InputKind[]).includes(kind);
}

// The chat models that can read this kind of file
export function modelsAccepting(kind: FileKind) {
  return CHAT_MODEL_OPTIONS.filter((m) => modelAccepts(m.id, kind));
}

export function isModelId(id: unknown): id is ModelId {
  return typeof id === "string" && id in MODELS;
}

// Can this model be used for this task?
export function supportsTask(id: ModelId, task: ModelTask): boolean {
  return (MODELS[id].tasks as readonly ModelTask[]).includes(task);
}
