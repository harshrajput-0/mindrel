import { z } from "zod";
import { baseProcedure, createTRPCRouter } from "../init";
import { inngest } from "@/inngest/client";
import { TRPCError } from "@trpc/server";
import { chatRouter } from "./chat";
import { listGeminiModelsToCheck } from "@/lib/data/voice-models";

// Disables provider testing in production to prevent public quota abuse.
function assertNotProduction() {
  if (process.env.NODE_ENV === "production") {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "AI provider testing is disabled in production",
    });
  }
}

// Default tested models; separate to bypass Inngest for instant feedback.
// Reverify working models with docs/testing-ai-providers.md.
const TEST_DEFAULT_MODEL = {
  groq: "openai/gpt-oss-120b",
  openrouter: "meta-llama/llama-3.3-70b-instruct",
  gemini: "gemini-flash-lite-latest",
} as const;

export const appRouter = createTRPCRouter({
  chat: chatRouter,

  // Calls the provider directly (no Inngest step, no retries) so the result
  // comes straight back to the UI. Use this for manually testing providers/
  // models; the production chat path should go through runPrompt + Inngest.
  testModel: baseProcedure
    .input(
      z.object({
        provider: z.enum(["groq", "openrouter", "gemini"]),
        prompt: z.string().min(1),
        model: z.string().optional(),
      }),
    )
    .mutation(async ({ input }) => {
      assertNotProduction(); // PRODUCTION CHECK
      const { provider, prompt } = input;
      const model = input.model?.trim() || TEST_DEFAULT_MODEL[provider];

      if (provider === "gemini") {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ role: "user", parts: [{ text: prompt }] }],
            }),
          },
        );
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.error?.message ?? `Gemini error ${res.status}`);
        }
        const part = data.candidates?.[0]?.content?.parts?.[0];
        return { model, text: part?.text ?? "" };
      }

      const baseUrl =
        provider === "groq" ? "https://api.groq.com/openai/v1" : "https://openrouter.ai/api/v1";
      const apiKey =
        provider === "groq" ? process.env.GROQ_API_KEY : process.env.OPENROUTER_API_KEY;

      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [{ role: "user", content: prompt }],
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error?.message ?? `${provider} error ${res.status}`);
      }
      return { model, text: data.choices?.[0]?.message?.content ?? "" };
    }),

  // Asks Google "does this model name exist?" for every Gemini model the app uses.
  // (models.get costs no tokens.) Use it to confirm names like gemini-4-hydrogen.
  checkModels: baseProcedure.mutation(async () => {
    assertNotProduction(); // PRODUCTION CHECK

    return Promise.all(
      listGeminiModelsToCheck().map(async ({ model, usedFor }) => {
        try {
          const res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}?key=${process.env.GEMINI_API_KEY}`,
          );
          const data = await res.json().catch(() => null);
          if (!res.ok) {
            return {
              model,
              usedFor,
              ok: false,
              note: data?.error?.message ?? `Error ${res.status}`,
            };
          }
          const methods: string[] = data?.supportedGenerationMethods ?? [];
          return { model, usedFor, ok: true, note: methods.join(", ") };
        } catch {
          return { model, usedFor, ok: false, note: "Could not reach Google" };
        }
      }),
    );
  }),

  // Fire-and-forget: sends an event to Inngest, which runs the provider call
  // as a durable step (with retries). Does NOT return the model's reply —
  // use testModel above for an immediate result in the UI.
  runPrompt: baseProcedure
    .input(
      z.object({
        provider: z.enum(["groq", "openrouter", "gemini"]),
        prompt: z.string(),
        model: z.string().optional(),
      }),
    )
    .mutation(async ({ input }) => {
      assertNotProduction(); // PRODUCTION CHECK
      await inngest.send({
        name: "ai/prompt.run",
        data: {
          provider: input.provider,
          prompt: input.prompt,
          model: input.model,
        },
      });

      return { success: true };
    }),

  invoke: baseProcedure
    .input(
      z.object({
        name: z.string(),
        email: z.string().email(),
      }),
    )
    .mutation(async ({ input }) => {
      await inngest.send({
        name: "test/hello.world",
        data: {
          name: input.name,
          email: input.email,
        },
      });
    }),

  create: baseProcedure
    .input(
      z.object({
        text: z.string(),
      }),
    )
    .query((opts) => {
      return {
        greeting: `hello ${opts.input.text}`,
      };
    }),
});

// export type definition of API
export type AppRouter = typeof appRouter;
