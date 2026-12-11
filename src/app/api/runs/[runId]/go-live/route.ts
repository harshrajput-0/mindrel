import { inngest } from "@/inngest/client";
import { prisma } from "@/lib/prisma";
import { getOwnedRun } from "@/lib/owner";
import { createNextjsDockerSandboxSteps } from "@/lib/sandbox";

// "Run in sandbox" / "Try again": starts phase 2 (go live) for a run.
// Only the owner of the run can do this. Clicking twice is safe: only one click can win the claim.
export async function POST(_req: Request, { params }: { params: Promise<{ runId: string }> }) {
  const { runId } = await params;

  // Not found, someone else's run, and old runs without an owner all get the same answer
  const run = await getOwnedRun(runId);
  if (!run) return Response.json({ error: "Not found" }, { status: 404 });
  if (run.status !== "done") {
    return Response.json({ error: "The build is not finished yet" }, { status: 409 });
  }

  // Only Next.js apps and React apps (built as a real project) can run in a sandbox
  if (run.kind !== "next" && run.kind !== "react") {
    return Response.json({ error: "This kind of app does not run in a sandbox" }, { status: 409 });
  }

  // Claim: idle or error -> running. The database lets only ONE request change it.
  let claimed = await prisma.run.updateMany({
    where: { id: runId, liveStatus: { in: ["idle", "error"] } },
    data: { liveStatus: "running", liveError: null },
  });

  // Already live? If its sandbox is still alive there is nothing to do.
  // If the sandbox is gone, start again (claim done -> running, again only one request wins).
  if (claimed.count === 0 && run.liveStatus === "done") {
    const alive = run.sandboxId ? await createNextjsDockerSandboxSteps.reuse(run.sandboxId) : false;
    if (alive) return Response.json({ liveStatus: "done" });

    claimed = await prisma.run.updateMany({
      where: { id: runId, liveStatus: "done" },
      data: { liveStatus: "running", liveError: null },
    });
  }

  // Someone else already started it (a double click). The chat just keeps polling.
  if (claimed.count === 0) return Response.json({ liveStatus: "running" });

  await inngest.send({ name: "code-agent/go-live", data: { runId } });
  return Response.json({ liveStatus: "running" });
}
