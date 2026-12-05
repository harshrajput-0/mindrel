import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { baseProcedure, createTRPCRouter } from "../init";
import { inngest } from "@/inngest/client";
import { prisma } from "@/lib/prisma";
import { isModelId } from "@/lib/data/models";

export const chatRouter = createTRPCRouter({
  // Step 1: the frontend sends the prompt + chosen model.
  // We save a "running" Run in the database and start the agent.
  send: baseProcedure
    .input(z.object({ prompt: z.string().min(1), modelId: z.string() }))
    .mutation(async ({ input }) => {
      if (!isModelId(input.modelId)) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Unknown model" });
      }

      const run = await prisma.run.create({
        data: { prompt: input.prompt, modelId: input.modelId },
      });

      await inngest.send({
        name: "code-agent/run",
        data: { runId: run.id, prompt: input.prompt, modelId: input.modelId },
      });

      return { runId: run.id };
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
