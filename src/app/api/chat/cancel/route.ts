import { z } from "zod";
import { inngest } from "@/inngest/client";
import { markRunFailed } from "@/inngest/agent/steps";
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

  // Update the database right away so the chat shows it as stopped. If some files are already saved,
  // the build becomes "incomplete" and can be continued. A build that just finished is not overwritten.
  await markRunFailed(runId, "Stopped");

  return Response.json({ ok: true });
}
