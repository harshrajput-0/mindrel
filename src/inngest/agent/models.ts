import { ModelId, MODELS } from "@/lib/models";
import { openai, gemini } from "@inngest/agent-kit";
import { createSignatureStore } from "./gemini-signatures";

// `remember` must get every raw answer of the model. Only Gemini needs it.
export function getModel(id: ModelId) {
  const cfg = MODELS[id];

  switch (cfg.provider) {
    case "groq":
      return {
        model: openai({
          model: cfg.model,
          baseUrl: "https://api.groq.com/openai/v1",
          apiKey: process.env.GROQ_API_KEY,
        }),
      };
    case "openrouter":
      return {
        model: openai({
          model: cfg.model,
          baseUrl: "https://openrouter.ai/api/v1",
          apiKey: process.env.OPENROUTER_API_KEY,
        }),
      };
    case "gemini": {
      const model = gemini({
        model: cfg.model,
        apiKey: process.env.GEMINI_API_KEY,
      });
      const signatures = createSignatureStore();
      const onCall = model.onCall;
      // Runs just before each request is sent, and may change the request body
      model.onCall = (copy, body) => {
        onCall?.(copy, body);
        signatures.restore(body as Parameters<typeof signatures.restore>[0]);
      };
      return { model, remember: signatures.remember };
    }
  }
}
