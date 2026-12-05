import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { baseProcedure, createTRPCRouter } from "../init";
import { inngest } from "@/inngest/client";
import { prisma } from "@/lib/prisma";
import { isModelId } from "@/lib/data/models";
import { askModel } from "@/lib/llm";
import { decideMode } from "@/lib/chat-router";

export const chatRouter = createTRPCRouter({
  // The frontend sends the whole conversation + chosen model.
  // First we decide: just chat, or build an app?
  send: baseProcedure
    .input(
      z.object({
        messages: z
          .array(
            z.object({
              role: z.enum(["user", "assistant"]),
              content: z.string(),
            }),
          )
          .min(1),
        modelId: z.string(),
        hasApp: z.boolean(), // was an app already built in this chat?
      }),
    )
    .mutation(async ({ input }) => {
      if (!isModelId(input.modelId)) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Unknown model" });
      }

      const mode = await decideMode(input.messages, input.hasApp);

      // Normal chat: ask the model and send the answer straight back
      if (mode === "chat") {
        const rawReply = await askModel(
          input.modelId,
          input.messages,
          "You are Mindrel, a helpful assistant. Keep answers clear and simple. " +
            "Reply in Markdown. Put code in fenced code blocks and always include the language name.",
        );

        // Removing resonaing text from reply (under <think>...</think>)
        const reply = rawReply.replace(/<think>[\s\S]*?<\/think>/g, "").trim();
        return { type: "chat" as const, reply };
      }

      // Build: save a "running" Run and start the agent in the background
      const prompt = input.messages[input.messages.length - 1].content;
      const run = await prisma.run.create({
        data: { prompt, modelId: input.modelId },
      });

      await inngest.send({
        name: "code-agent/run",
        data: { runId: run.id, prompt, modelId: input.modelId },
      });

      return { type: "build" as const, runId: run.id };
    }),

  // Step 2: the frontend asks every few seconds "is it done yet?"
  getRun: baseProcedure
    .input(z.object({ runId: z.string() }))
    .query(async ({ input }) => {
      const run = await prisma.run.findUnique({ where: { id: input.runId } });
      if (!run) throw new TRPCError({ code: "NOT_FOUND" });

      return {
        status: run.status,
        url: run.url,
        summary: run.summary,
        error: run.error,
        files: (run.files ?? {}) as Record<string, string>,
      };
    }),
});
