import { prisma } from "@/lib/prisma";
import { MAX_RESUMES } from "@/lib/constants";

export type ContinueClaim =
  { ok: true } | { ok: false; reason: "already-running" | "limit" | "not-incomplete" };

// "Continue building": changes the run from "incomplete" to "running".
// The database lets only ONE request make that change, so a double click cannot start two builds.
// A build can be continued at most MAX_RESUMES times.
export async function claimContinue(runId: string): Promise<ContinueClaim> {
  const claimed = await prisma.run.updateMany({
    where: { id: runId, status: "incomplete", resumeCount: { lt: MAX_RESUMES } },
    data: { status: "running", error: null, finishedAt: null, resumeCount: { increment: 1 } },
  });
  if (claimed.count === 1) return { ok: true };

  // It did not change. Find out why, so the person gets a clear answer.
  const run = await prisma.run.findUnique({
    where: { id: runId },
    select: { status: true, resumeCount: true },
  });
  if (run?.status === "running") return { ok: false, reason: "already-running" };
  if (run?.status === "incomplete" && run.resumeCount >= MAX_RESUMES) {
    return { ok: false, reason: "limit" };
  }
  return { ok: false, reason: "not-incomplete" };
}

// Puts the run back to "incomplete" if the build could not be started after all
export async function releaseContinue(runId: string) {
  await prisma.run.updateMany({
    where: { id: runId, status: "running" },
    data: {
      status: "incomplete",
      error: "Could not continue the build. Please try again.",
      finishedAt: new Date(),
      resumeCount: { decrement: 1 },
    },
  });
}
