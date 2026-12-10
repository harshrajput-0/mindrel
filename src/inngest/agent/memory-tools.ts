import { createTool } from "@inngest/agent-kit";
import { z } from "zod";
import { startStep, finishStep } from "./steps";
import { shorten, truncateHead } from "./tools";
import { STEP_FILE_MAX_CHARS } from "@/lib/constants";
import { cleanPath } from "@/lib/files";

// Phase 1 tools: the "files" live in the agent state (a path -> content map),
// not in a sandbox. They have the same names as the sandbox tools, so the
// agent works the same way, only much faster.

// package.json must stay valid JSON, otherwise npm install fails later
function isValidJson(text: string) {
  try {
    JSON.parse(text);
    return true;
  } catch {
    return false;
  }
}

export const createOrUpdateFilesInMemory = createTool({
  name: "createOrUpdateFiles",
  description: "Create or overwrite files in the project. Write one or two files per call.",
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

    const result = await step?.run("createOrUpdateFiles", async () => {
      const next: Record<string, string> = { ...(network.state.data.files ?? {}) };
      const problems: string[] = [];

      for (const f of files) {
        const path = cleanPath(f.path);
        if (!path) {
          problems.push(`Not a valid file path: ${f.path}`);
          continue;
        }

        const stepId = await startStep(runId, `Writing ${path}`, `Retrying ${path}`);

        if (path === "package.json" && !isValidJson(f.content)) {
          problems.push("package.json is not valid JSON. Write it again.");
          await finishStep(stepId, "error", "package.json is not valid JSON");
          continue;
        }

        next[path] = f.content;
        await finishStep(stepId, "done", truncateHead(f.content, STEP_FILE_MAX_CHARS));
      }

      return { files: next, problems };
    });

    if (!result) return "Error: could not write the files.";
    network.state.data.files = result.files;
    return result.problems.length === 0
      ? "Files written"
      : `Some files were not written: ${result.problems.join(" ")}`;
  },
});

export const readFilesInMemory = createTool({
  name: "readFiles",
  description: "Read files from the project",
  parameters: z.object({
    files: z.array(z.string()),
  }),

  handler: async ({ files }, { network, step }) => {
    return await step?.run("readFiles", async () => {
      const stepId = await startStep(
        network.state.data.runId,
        `Reading ${shorten(files.join(", "))}`,
      );
      const saved: Record<string, string> = network.state.data.files ?? {};

      // A missing file only gets its own error entry, the other files still come back
      const out = files.map((requested) => {
        const path = cleanPath(requested);
        const content = path ? saved[path] : undefined;
        return content === undefined
          ? { path: requested, error: "File not found" }
          : { path: requested, content: truncateHead(content) };
      });

      await finishStep(stepId, "done");
      return JSON.stringify(out);
    });
  },
});
