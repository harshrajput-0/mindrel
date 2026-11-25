import { createNextjsDockerSandbox } from "@/lib/sandbox"

export async function GET() {
  const result = await createNextjsDockerSandbox()
  return Response.json(result)
}