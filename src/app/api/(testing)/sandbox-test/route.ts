import { testSandbox } from "@/lib/sandbox"

export async function GET() {
  const logs = await testSandbox()
  return Response.json({ logs })
}