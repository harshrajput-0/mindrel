import { createTool } from "@inngest/agent-kit";

import { getSandbox } from "@/lib/sandbox";
import { z } from "zod";

export const terminal = createTool({
  name: "terminal",
  description:
    "Run a shell command in the sandbox (npm install, build, ls, etc.)",
  parameters: z.object({ 
    command: z.string(),
  }),

  handler: async ({ command }, { network, step }) => {
    return await step?.run("terminal", async () => {
      const buffers = { stdout: "", stderr: "" };

      try {
        const sbx = await getSandbox(network.state.data.sandboxId);
        const result = await sbx.commands.run(command, {
          onStdout: (d: string) => {buffers.stdout += d},
          onStderr: (d: string) => {buffers.stderr += d},
        });

        return result.stdout;
      } catch (e) {
        // Return error so model can read it and correct itself
        return `Command failed: ${e}\nstdout: ${buffers.stdout}\nstderr: ${buffers.stderr}`;
      }
    });
  },
});


export const createOrUpdateFiles = createTool({
  name: "createOrUpdateFiles",
  description: "Create or overwrite files in sandbox",
  parameters: z.object({
    files: z.array(z.object({
      path: z.string(),
      content: z.string(),
    })),
  }),

  handler: async ({ files }, { network, step }) => {
    const updated = await step?.run("createOrUpdateFiles", async () => {
      try {
        const state = network.state.data;
        const sbx = await getSandbox(state.sandboxId);
        const next = {...(state.files ?? {}) };

        for (const f of files) {
          await sbx.files.write(f.path, f.content);
          next[f.path] = f.content;
        }

        return next;
      } catch (e) {
        return `Error: ${e instanceof Error ? e.message : String(e)}`;
      }
    });

    if (typeof updated === "object") network.state.data.files = updated;
    return typeof updated === "object" ? "Files written" : updated;
  },
});


export const readFiles = createTool({
  name: "readFiles",
  description: "Read files from the sandbox",
  parameters: z.object({
    files: z.array(z.string()),
  }),

  handler: async ({files}, {network, step}) => {
    return await step?.run("readFiles", async () => {
      try {
        const sbx = await getSandbox(network.state.data.sandbox);
        const out = [];

        for (const path of files) {
          out.push({ path, content: await sbx.files.read(path) });
        }

        return JSON.stringify(out);
      } catch (e) {
        return `Error: ${e instanceof Error ? e.message : String(e)}`;
      }
    });
  },
});
