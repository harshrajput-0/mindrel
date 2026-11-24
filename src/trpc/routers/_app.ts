import { z } from "zod";
import { baseProcedure, createTRPCRouter } from "../init";
import { inngest } from "@/inngest/client";

export const appRouter = createTRPCRouter({
  runPrompt: baseProcedure
    .input(
      z.object({
        provider: z.enum(["groq", "openrouter", "gemini"]),
        prompt: z.string(),
        model: z.string().optional(),
      }),
    )
    .mutation(async ({ input }) => {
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