import { createTool } from "@inngest/agent-kit";

import { getSandbox } from "@/lib/sandbox";
import { z } from "zod";
import { startStep, finishStep } from "./steps";
import { searchWeb } from "@/lib/tavily";
import {
  APP_DIR,
  STEP_FILE_MAX_CHARS,
  STEP_LOG_MAX_CHARS,
  TOOL_OUTPUT_MAX_CHARS,
  INSTALL_BUILD_TIMEOUT_MS,
} from "@/lib/constants";
import { cleanPath } from "@/lib/files";

const ROOT = APP_DIR;
const resolvePath = (p: string) => (p.startsWith("/") ? p : `${ROOT}/${p}`);

// Keep the END of long output: errors and results are usually at the bottom
function truncateTail(text: string, max = TOOL_OUTPUT_MAX_CHARS) {
  if (text.length <= max) return text;
  return `...[truncated ${text.length - max} chars]...\n` + text.slice(-max);
}

// Short label for a long command
export const shorten = (text: string, max = 50) =>
  text.length > max ? `${text.slice(0, max - 3)}...` : text;

// Keep the START of long file content
export function truncateHead(text: string, max = TOOL_OUTPUT_MAX_CHARS) {
  if (text.length <= max) return text;
  return text.slice(0, max) + `\n...[truncated ${text.length - max} chars]...`;
}

function sandboxIdOf(state: { sandboxId?: string }): string {
  if (!state.sandboxId) throw new Error("There is no sandbox in this mode");
  return state.sandboxId;
}

export const terminal = createTool({
  name: "terminal",
  description: "Run a shell command in the sandbox (npm install, build, ls, etc.)",
  parameters: z.object({
    command: z.string(),
  }),

  handler: async ({ command }, { network, step }) => {
    return await step?.run("terminal", async () => {
      const runId = network.state.data.runId;
      const stepId = await startStep(runId, `Running ${shorten(command)}`);
      const buffers = { stdout: "", stderr: "" };

      try {
        const sbx = await getSandbox(sandboxIdOf(network.state.data));
        const result = await sbx.commands.run(command, {
          cwd: ROOT,
          timeoutMs: INSTALL_BUILD_TIMEOUT_MS,
          onStdout: (d: string) => {
            buffers.stdout += d;
          },
          onStderr: (d: string) => {
            buffers.stderr += d;
          },
        });

        await finishStep(
          stepId,
          "done",
          `$ ${command}\n${truncateTail(result.stdout, STEP_LOG_MAX_CHARS)}`,
        );
        return truncateTail(result.stdout);
      } catch (e) {
        // Return error so model can read it and correct itself
        const message = truncateTail(
          `Command failed: ${e}\nstdout: ${buffers.stdout}\nstderr: ${buffers.stderr}`,
        );
        await finishStep(
          stepId,
          "error",
          `$ ${command}\n${truncateTail(message, STEP_LOG_MAX_CHARS)}`,
        );
        return message;
      }
    });
  },
});

export const createOrUpdateFiles = createTool({
  name: "createOrUpdateFiles",
  description: "Create or overwrite files in sandbox",
  parameters: z.object({
    files: z.array(
      z.object({
        path: z.string(),
        content: z.string(),
      }),
    ),
  }),

  handler: async ({ files }, { network, step }) => {
    const runId = network.state.data.runId;

    const updated = await step?.run("createOrUpdateFiles", async () => {
      const state = network.state.data;
      const next = { ...(state.files ?? {}) };
      let currentStep: number | null = null; // the file being written right now

      try {
        const sbx = await getSandbox(sandboxIdOf(state));

        for (const f of files) {
          const path = cleanPath(f.path);
          if (!path) throw new Error(`Not a valid path: ${f.path}`);

          currentStep = await startStep(runId, `Writing ${path}`, `Retrying ${path}`);
          await sbx.files.write(resolvePath(path), f.content);
          next[path] = f.content;
          await finishStep(currentStep, "done", truncateHead(f.content, STEP_FILE_MAX_CHARS));
          currentStep = null;
        }

        return next;
      } catch (e) {
        const message = e instanceof Error ? e.message : String(e);
        await finishStep(currentStep, "error", message); // shows a red cross in the chat
        return `Error: ${message}`;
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

  handler: async ({ files }, { network, step }) => {
    return await step?.run("readFiles", async () => {
      const stepId = await startStep(
        network.state.data.runId,
        `Reading ${shorten(files.join(", "))}`,
      );

      try {
        const sbx = await getSandbox(sandboxIdOf(network.state.data));
        const out: { path: string; content?: string; error?: string }[] = [];

        for (const path of files) {
          try {
            const content = await sbx.files.read(resolvePath(path));
            out.push({ path, content: truncateHead(content) });
          } catch {
            out.push({ path, error: "File not found" });
          }
        }

        await finishStep(stepId, "done");
        return JSON.stringify(out);
      } catch (e) {
        const message = e instanceof Error ? e.message : String(e);
        await finishStep(stepId, "error", message);
        return `Error: ${message}`;
      }
    });
  },
});

export const webSearch = createTool({
  name: "webSearch",
  description:
    "Search the web for up-to-date information you do not know, such as a package's current " +
    "API, latest version or setup steps. Do not use it for things you already know.",
  parameters: z.object({
    query: z.string().describe("A short search query"),
  }),

  handler: async ({ query }, { network, step }) => {
    return await step?.run("webSearch", async () => {
      const stepId = await startStep(
        network.state.data.runId,
        `Searching the web: ${shorten(query)}`,
      );

      try {
        const results = await searchWeb(query);

        if (results.length === 0) {
          await finishStep(stepId, "done", "No results found");
          return "No results found.";
        }

        // Show the pages in the chat, and give the text to the agent
        await finishStep(stepId, "done", results.map((r) => `${r.title}\n${r.url}`).join("\n\n"));
        return truncateHead(
          results.map((r, i) => `[${i + 1}] ${r.title}\n${r.url}\n${r.content}`).join("\n\n"),
        );
      } catch (e) {
        // Return the error so the agent can carry on without search
        const message = e instanceof Error ? e.message : String(e);
        await finishStep(stepId, "error", message);
        return `Search failed: ${message}. Continue without it.`;
      }
    });
  },
});
