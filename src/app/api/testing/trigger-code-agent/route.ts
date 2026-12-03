import { inngest } from "@/inngest/client";

export async function GET() {
  const result = await inngest.send({
    name: "code-agent/run",
    data: { prompt: "Build a todo app" },
  });
  
  return Response.json({ triggered: true, eventId: result.ids[0] });
}
