import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { baseProcedure, createTRPCRouter } from "../init";
import { prisma } from "@/lib/prisma";
import { isProjectKind } from "@/lib/kind";
import { isPlan, planProgress } from "@/lib/plan";
import { MAX_RESUMES } from "@/lib/constants";

export const chatRouter = createTRPCRouter({
  // The chat asks every second or two: "how is the build going?"
  // (Sending messages happens in src/app/api/chat/route.ts so it can stream.)
  getRun: baseProcedure.input(z.object({ runId: z.string() })).query(async ({ input, ctx }) => {
    const run = await prisma.run.findUnique({ where: { id: input.runId } });
    if (!run) throw new TRPCError({ code: "NOT_FOUND" });

    // A run that belongs to someone else looks like it does not exist.
    // Old runs have no owner: they can still be opened (view only).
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

    // Old runs were built in a sandbox the old way: they are live, at their old address.
    const liveStatus = (isOldRun ? "done" : run.liveStatus) as
      "idle" | "running" | "done" | "error";
    const liveUrl = run.liveUrl ?? (isOldRun ? run.url : null);

    // The steps of "go live" are the ones created after phase 1 finished
    const liveSteps = run.finishedAt
      ? steps.filter((s) => s.createdAt.getTime() > run.finishedAt!.getTime()).map(toStep)
      : [];

    // The plan with what is done so far (worked out from the files)
    const files = (run.files ?? {}) as Record<string, string>;
    const plan = isPlan(run.plan) ? planProgress(run.plan, files) : null;

    return {
      status: run.status,
      kind: isProjectKind(run.kind) ? run.kind : ("next" as const),
      summary: run.summary,
      error: run.error,
      seconds,
      files,
      steps: steps.map(toStep),
      liveStatus,
      liveUrl,
      liveError: run.liveError,
      liveSteps,
      canManage: !isOldRun, // only runs with an owner can be zipped or sent live
      plan,
      // A stopped or failed build with files saved can be continued (a limited number of times)
      canContinue: !isOldRun && run.status === "incomplete" && run.resumeCount < MAX_RESUMES,
    };
  }),
});
