import "server-only"
import { Sandbox } from "@e2b/code-interpreter"

export async function testSandbox() {
  const sbx = await Sandbox.create({ apiKey: process.env.E2B_API_KEY })
  console.log("Sandbox created:", sbx.sandboxId)

  const execution = await sbx.runCode('print("sandbox is alive")')

  // comment this out temporarily to check the dashboard while it's alive
  // await sbx.kill()

  return execution.logs // only return logs, never the sbx object itself
}