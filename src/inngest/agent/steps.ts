import { prisma } from "@/lib/prisma";
import { STEP_DETAIL_MAX_CHARS } from "@/lib/constants";
import { isPlan, planProgress } from "@/lib/plan";
import { MODELS, isModelId } from "@/lib/data/models";
import { explainModelError } from "@/lib/model-errors";

// These save what the agent is doing so the chat can show it.
// If there is no runId (for example a test trigger) they do nothing.

// Adds a "running" step. Returns its id so we can finish it later.
export async function startStep(
  runId: string | undefined,
  label: string,
  retryLabel?: string, // used instead of label if the same step already failed before
): Promise<number | null> {
  if (!runId) return null;

  let finalLabel = label;
  if (retryLabel) {
    const failedBefore = await prisma.runStep.count({
      where: { runId, label, status: "error" },
    });
    if (failedBefore > 0) finalLabel = retryLabel;
  }

  const step = await prisma.runStep.create({ data: { runId, label: finalLabel } });
  return step.id;
}

// Marks a step as done or failed and saves its details
export async function finishStep(id: number | null, status: "done" | "error", detail?: string) {
  if (id === null) return;
  await prisma.runStep.update({
    where: { id },
    data: { status, detail: detail?.slice(0, STEP_DETAIL_MAX_CHARS) },
  });
}

// Runs one piece of work and records it as a step
export async function trackStep<T>(
  runId: string | undefined,
  label: string,
  work: () => Promise<T>,
  detail?: (result: T) => string,
): Promise<T> {
  const id = await startStep(runId, label);
  try {
    const result = await work();
    await finishStep(id, "done", detail?.(result));
    return result;
  } catch (e) {
    await finishStep(id, "error", e instanceof Error ? e.message : String(e));
    throw e;
  }
}

// Marks a run (and any step still "running") as failed, so the chat never hangs on "running".
// Only touches a run that is still running, so a finished or stopped run is not overwritten.
export async function markRunFailed(runId: string | undefined, message: string) {
  if (!runId) return;

  await prisma.runStep.updateMany({
    where: { runId, status: "running" },
    data: { status: "error" },
  });

  const run = await prisma.run.findUnique({
    where: { id: runId },
    select: { plan: true, files: true, modelId: true },
  });

  // "429 RESOURCE_EXHAUSTED..." becomes "Gemini 4 Hydrogen is over its free limit. Choose another model..."
  const savedModelId: unknown = run?.modelId;
  const label = isModelId(savedModelId) ? MODELS[savedModelId].label : "The model";
  const friendlyMessage = explainModelError(message, label);

  const progress =
    run && isPlan(run.plan)
      ? planProgress(run.plan, (run.files ?? {}) as Record<string, string>)
      : null;
  const canContinue = progress !== null && progress.done > 0;

  await prisma.run.updateMany({
    where: { id: runId, status: "running" },
    data: {
      status: canContinue ? "incomplete" : "error",
      error: friendlyMessage,
      finishedAt: new Date(),
    },
  });
}

// Marks a "go live" attempt as failed, so the preview card shows the error and a "Try again" button.
// Only touches a run that is still going live, so a finished one is not overwritten.
export async function markLiveFailed(runId: string | undefined, message: string) {
  if (!runId) return;

  await prisma.runStep.updateMany({
    where: { runId, status: "running" },
    data: { status: "error" },
  });
  await prisma.run.updateMany({
    where: { id: runId, liveStatus: "running" },
    data: { liveStatus: "error", liveError: message.slice(0, 2000) },
  });
}
