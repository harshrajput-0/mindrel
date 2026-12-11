import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { baseProcedure, createTRPCRouter } from "../init";
import { prisma } from "@/lib/prisma";
import { isProjectKind } from "@/lib/kind";

export const chatRouter = createTRPCRouter({
  // The chat asks every second or two: "how is the build going?"
  // (Sending messages happens in src/app/api/chat/route.ts so it can stream.)
  getRun: baseProcedure.input(z.object({ runId: z.string() })).query(async ({ input, ctx }) => {
    const run = await prisma.run.findUnique({ where: { id: input.runId } });
    if (!run) throw new TRPCError({ code: "NOT_FOUND" });

    const isOldRun = run.ownerId === null;
    if (!isOldRun && run.ownerId !== ctx.ownerId) throw new TRPCError({ code: "NOT_FOUND" });

    const steps = await prisma.runStep.findMany({
      where: { runId: input.runId },
      orderBy: { id: "asc" },
    });

    const seconds = run.finishedAt
      ? Math.round((run.finishedAt.getTime() - run.createdAt.getTime()) / 1000)
      : null;

    const toStep = (s: (typeof steps)[number]) => ({
      id: s.id,
      label: s.label,
      detail: s.detail,
      status: s.status as "running" | "done" | "error",
    });

    const liveStatus = (isOldRun ? "done" : run.liveStatus) as
      "idle" | "running" | "done" | "error";
    const liveUrl = run.liveUrl ?? (isOldRun ? run.url : null);

    const liveSteps = run.finishedAt
      ? steps.filter((s) => s.createdAt.getTime() > run.finishedAt!.getTime()).map(toStep)
      : [];

    return {
      status: run.status,
      kind: isProjectKind(run.kind) ? run.kind : ("next" as const),
      url: run.url,
      summary: run.summary,
      error: run.error,
      seconds,
      files: (run.files ?? {}) as Record<string, string>,
      steps: steps.map(toStep),
      liveStatus,
      liveUrl,
      liveError: run.liveError,
      liveSteps,
      canManage: !isOldRun,
    };
  }),
});
