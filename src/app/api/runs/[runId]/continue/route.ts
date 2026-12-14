import { inngest } from "@/inngest/client";
import { getOwnedRun } from "@/lib/owner";
import { claimContinue, releaseContinue } from "@/lib/continue-run";
import { MAX_RESUMES } from "@/lib/constants";
import { isModelId, supportsTask } from "@/lib/data/models";
import { prisma } from "@/lib/prisma";

// "Continue building": restarts a stopped or failed build from its saved files and its plan.
// Only the owner of the run can do this. Clicking twice is safe: only one click can win the claim.
//
// The body may say { modelId }: the coding model chosen in the model menu right now. That is how a
// build that stopped on a busy or rate-limited model can go on with a different one.
export async function POST(req: Request, { params }: { params: Promise<{ runId: string }> }) {
  const { runId } = await params;

  const body = await req.json().catch(() => null);
  const chosen: unknown = body?.modelId;
  if (chosen !== undefined && (!isModelId(chosen) || !supportsTask(chosen, "coding"))) {
    return Response.json({ error: "Unknown coding model" }, { status: 400 });
  }

  // Not found, someone else's run, and old runs without an owner all get the same answer
  const run = await getOwnedRun(runId);
  if (!run) return Response.json({ error: "Not found" }, { status: 404 });

  const claim = await claimContinue(runId);
  if (!claim.ok) {
    // A double click: it is already running, the chat just keeps watching
    if (claim.reason === "already-running") return Response.json({ status: "running" });
    if (claim.reason === "limit") {
      return Response.json(
        {
          error: `This build was already continued ${MAX_RESUMES} times. Please send a new message.`,
        },
        { status: 409 },
      );
    }
    return Response.json({ error: "This build cannot be continued" }, { status: 409 });
  }

  // Go live later uses the run's model too, so the new choice is saved on the run
  const modelId: string = typeof chosen === "string" ? chosen : run.modelId;

  try {
    if (modelId !== run.modelId) {
      await prisma.run.update({ where: { id: runId }, data: { modelId } });
    }

    await inngest.send({
      name: "code-agent/run",
      data: {
        runId,
        prompt: run.prompt,
        modelId,
        previousRunId: run.previousRunId ?? undefined,
        kind: run.kind,
        resume: true, // same run: continue from its saved files and its plan
      },
    });
  } catch {
    await releaseContinue(runId); // do not leave the run stuck on "running"
    return Response.json({ error: "Could not start the build" }, { status: 502 });
  }

  return Response.json({ status: "running" });
}
