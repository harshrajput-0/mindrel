import { ModelId, MODELS } from "@/lib/data/models";
import { openai, gemini } from "@inngest/agent-kit";

export function getModel(id: ModelId) {
  const cfg = MODELS[id];

  switch (cfg.provider) {
    case "groq":
      return openai({
        model: cfg.model,
        baseUrl: "https://api.groq.com/openai/v1",
        apiKey: process.env.GROQ_API_KEY,
      });
    case "openrouter":
      return openai({
        model: cfg.model,
        baseUrl: "https://openrouter.ai/api/v1",
        apiKey: process.env.OPENROUTER_API_KEY,
      });
    case "gemini":
      return gemini({
        model: cfg.model,
        apiKey: process.env.GEMINI_API_KEY,
      });
  }
}
