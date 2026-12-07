import type { GetStepTools } from "inngest";
import type { inngest } from "./client";

type Step = GetStepTools<typeof inngest>;

export type Provider = "groq" | "openrouter" | "gemini";

// Sensible default model per provider. Override per-call with `model`.
const DEFAULT_MODEL: Record<Provider, string> = {
  groq: "openai/gpt-oss-120b",
  openrouter: "meta-llama/llama-3.3-70b-instruct",
  gemini: "gemini-flash-lite-latest", // resolves to gemini-3.5-flash-lite, confirmed working
};

/**
 * Runs a prompt through the selected provider inside an Inngest step.
 * Groq and OpenRouter use the OpenAI adapter with custom base URLs.
 * Gemini uses a separate handler for its native API format.
 *
 * Usage:
 *   const text = await runWithProvider(step, "groq", "Say hi");
 */

export async function runWithProvider(
  step: Step,
  provider: Provider,
  prompt: string,
  options?: { model?: string },
): Promise<string> {
  const model = options?.model ?? DEFAULT_MODEL[provider];

  switch (provider) {
    case "groq": {
      const aiModel = step.ai.models.openai({
        model,
        baseUrl: "https://api.groq.com/openai/v1",
        apiKey: process.env.GROQ_API_KEY,
      });

      const response = await step.ai.infer(`call-groq-${model}`, {
        model: aiModel,
        body: {
          messages: [{ role: "user", content: prompt }],
        },
      });

      return response.choices?.[0]?.message?.content ?? "";
    }

    case "openrouter": {
      const aiModel = step.ai.models.openai({
        model,
        baseUrl: "https://openrouter.ai/api/v1",
        apiKey: process.env.OPENROUTER_API_KEY,
      });

      const response = await step.ai.infer(`call-openrouter-${model}`, {
        model: aiModel,
        body: {
          messages: [{ role: "user", content: prompt }],
        },
      });

      return response.choices?.[0]?.message?.content ?? "";
    }

    case "gemini": {
      const aiModel = step.ai.models.gemini({
        model,
        apiKey: process.env.GEMINI_API_KEY,
      });

      const response = await step.ai.infer(`call-gemini-${model}`, {
        model: aiModel,
        body: {
          contents: [{ role: "user", parts: [{ text: prompt }] }],
        },
      });

      const part = response.candidates?.[0]?.content?.parts?.[0];
      if (!part || !("text" in part)) {
        throw new Error(`Gemini error: ${JSON.stringify(response)}`);
      }
      return part.text;
    }

    default: {
      // Exhaustiveness check — TS will error here if a Provider case is
      // added above without being handled.
      const _exhaustive: never = provider;
      throw new Error(`Unhandled provider: ${_exhaustive}`);
    }
  }
}
