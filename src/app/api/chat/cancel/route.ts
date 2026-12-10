import { z } from "zod";
import { inngest } from "@/inngest/client";
import { prisma } from "@/lib/prisma";
import { getOwnedRun } from "@/lib/owner";

// Called when the user presses stop during a build.
export async function POST(req: Request) {
  const parsed = z.object({ runId: z.string() }).safeParse(await req.json());
  if (!parsed.success) {
    return Response.json({ error: "Bad request" }, { status: 400 });
  }
  const { runId } = parsed.data;

  // Only the owner of the run can stop it
  if (!(await getOwnedRun(runId))) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  // Cancel the Inngest run. Inngest stops it before its next step starts
  // (see cancelOn in inngest/agent/function.ts).
  await inngest.send({ name: "code-agent/cancel", data: { runId } });

  // Update the database right away so the chat shows it as stopped.
  // Only touch a run that is still running, so a build that just finished is not overwritten.
  await prisma.runStep.updateMany({
    where: { runId, status: "running" },
    data: { status: "error" },
  });
  await prisma.run.updateMany({
    where: { id: runId, status: "running" },
    data: { status: "error", error: "Stopped", finishedAt: new Date() },
  });

  return Response.json({ ok: true });
}
