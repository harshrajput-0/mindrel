import { inngest } from "@/inngest/client";
import { getOwnedRun } from "@/lib/owner";
import { claimContinue, releaseContinue } from "@/lib/continue-run";
import { MAX_RESUMES } from "@/lib/constants";

// "Continue building": restarts a stopped or failed build from its saved files and its plan.
// Only the owner of the run can do this. Clicking twice is safe: only one click can win the claim.
export async function POST(_req: Request, { params }: { params: Promise<{ runId: string }> }) {
  const { runId } = await params;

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

  try {
    await inngest.send({
      name: "code-agent/run",
      data: {
        runId,
        prompt: run.prompt,
        modelId: run.modelId,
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
