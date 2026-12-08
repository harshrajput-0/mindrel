// For storing model data
// Used for frontend dropdown

export const MODELS = {
  "gpt-oss-120b": {
    label: "GPT-OSS 120B",
    provider: "groq",
    model: "openai/gpt-oss-120b",
  },
  "llama-3.3-70b": {
    label: "Llama 3.3 70B",
    provider: "openrouter",
    model: "meta-llama/llama-3.3-70b-instruct",
  },
  "gemini-flash-lite": {
    label: "Gemini Flash Lite",
    provider: "gemini",
    model: "gemini-flash-lite-latest",
  },
  // THESE MODELS EXPERIENCE HIGH TRAFIC
  // "gemini-3.8-flash": {
  //   label: "Gemini 3.8 Flash",
  //   provider: "gemini",
  //   model: "gemini-3.8-flash",
  // },
  // "gemini-3.6-flash": {
  //   label: "Gemini 3.6 Flash",
  //   provider: "gemini",
  //   model: "gemini-3.6-flash",
  // },
  "gemini-3.5-flash-lite": {
    label: "Gemini 3.5 Flash-Lite",
    provider: "gemini",
    model: "gemini-3.5-flash-lite",
  },
  "gemini-3.1-flash-lite": {
    label: "Gemini 3.1 Flash-Lite",
    provider: "gemini",
    model: "gemini-3.1-flash-lite",
  },
  "ernie-5.5-flash": {
    label: "ERNIE 5.5 Flash (Preview)",
    provider: "openrouter",
    model: "baidu/ernie-5.5-flash-preview:free",
  },
  "nemotron-3-ultra": {
    label: "Nemotron 3 Ultra",
    provider: "openrouter",
    model: "nvidia/nemotron-3-ultra-550b-a55b:free",
  },
} as const;

export type ModelId = keyof typeof MODELS;

export const DEFAULT_MODEL_ID: ModelId = "gemini-flash-lite";

export const MODEL_OPTIONS = Object.entries(MODELS).map(([id, m]) => ({
  id: id as ModelId,
  label: m.label,
  provider: m.provider,
}));

export function isModelId(id: unknown): id is ModelId {
  return typeof id === "string" && id in MODELS;
}
