import { z } from "zod";
import { inngest } from "@/inngest/client";
import { prisma } from "@/lib/prisma";

// Called when the user presses stop during a build.
export async function POST(req: Request) {
  const parsed = z.object({ runId: z.string() }).safeParse(await req.json());
  if (!parsed.success) {
    return Response.json({ error: "Bad request" }, { status: 400 });
  }
  const { runId } = parsed.data;

  // Tell Inngest to stop the agent (it stops before its next step)
  await inngest.send({ name: "code-agent/cancel", data: { runId } });

  // Update the database right away so the chat shows it as stopped
  await prisma.runStep.updateMany({
    where: { runId, status: "running" },
    data: { status: "error" },
  });
  await prisma.run.update({
    where: { id: runId },
    data: { status: "error", error: "Stopped", finishedAt: new Date() },
  });

  return Response.json({ ok: true });
}
