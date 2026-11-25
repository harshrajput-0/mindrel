import { inngest } from "@/inngest/client"

export async function GET() {
  const result = await inngest.send({
    name: "sandbox/nextjs.create",
    data: {},
  })
  return Response.json({ triggered: true, eventId: result.ids[0] })
}