import { createTool } from "@inngest/agent-kit";
import { z } from "zod";
import { startStep, finishStep } from "./steps";
import { shorten, truncateHead } from "./tools";
import { STEP_FILE_MAX_CHARS } from "@/lib/constants";
import { cleanPath } from "@/lib/files";
import { baselineOf, MAX_PLAN_FILES, type RunPlan } from "@/lib/plan";
import { prisma } from "@/lib/prisma";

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

// The agent makes its plan FIRST. It is saved on the Run, so if the build stops (error, limit, stop button)
// it can be continued later and the agent knows what it was building.
export const createPlan = createTool({
  name: "createPlan",
  description:
    "Make the plan for this build. Call it ONCE, before writing any file. " +
    "List the files you will create or change, each with a short purpose, in the order you will write them.",
  parameters: z.object({
    title: z.string(),
    files: z.array(z.object({ path: z.string(), purpose: z.string() })),
  }),

  handler: async ({ title, files }, { network, step }) => {
    const runId = network.state.data.runId;

    // A continued build already has its plan. Keep following it.
    if (network.state.data.planLocked && network.state.data.plan) {
      return "The plan already exists. Do not make a new one. Write the remaining files.";
    }

    const result = await step?.run("createPlan", async () => {
      const seen = new Set<string>();
      const items: RunPlan["items"] = [];
      for (const f of files) {
        const path = cleanPath(f.path);
        if (!path || seen.has(path)) continue; // skip bad and repeated paths
        seen.add(path);
        items.push({ path, purpose: f.purpose.slice(0, 120) });
      }
      if (items.length === 0) return { error: "The plan has no valid file paths." };

      const plan: RunPlan = {
        title: title.slice(0, 80),
        items: items.slice(0, MAX_PLAN_FILES),
        // Remember what every file looked like now, so "done" means "changed since the plan was made"
        baseline: baselineOf(network.state.data.files ?? {}),
      };

      const stepId = await startStep(runId, "Planning the build");
      if (runId) {
        // JSON round trip: the database wants plain JSON
        await prisma.run.update({
          where: { id: runId },
          data: { plan: JSON.parse(JSON.stringify(plan)) },
        });
      }
      await finishStep(stepId, "done", plan.items.map((i) => `${i.path}: ${i.purpose}`).join("\n"));
      return { plan };
    });

    if (!result) return "Error: could not save the plan.";
    if ("error" in result) return `Error: ${result.error}`;
    network.state.data.plan = result.plan;
    return `Plan saved with ${result.plan.items.length} files. Now write the files in that order.`;
  },
});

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

    // The plan comes first (React, Express and Next.js builds)
    if (network.state.data.planRequired && !network.state.data.plan) {
      return "Error: make the plan first. Call createPlan before writing any file.";
    }

    const result = await step?.run("createOrUpdateFiles", async () => {
      const next: Record<string, string> = { ...(network.state.data.files ?? {}) };
      const problems: string[] = [];
      const written: string[] = [];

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
        written.push(path);
        await finishStep(stepId, "done", truncateHead(f.content, STEP_FILE_MAX_CHARS));
      }

      // A file that is not in the plan is added to it, so the progress count stays right
      let plan: RunPlan | null = network.state.data.plan ?? null;
      if (plan) {
        const known = new Set(plan.items.map((i) => i.path));
        const extra = written.filter((p) => !known.has(p));
        if (extra.length > 0) {
          plan = {
            ...plan,
            items: [
              ...plan.items,
              ...extra.map((path) => ({ path, purpose: "added while building" })),
            ],
          };
        }
      }

      // SAVE NOW. If the build stops later (an error, the limit, the stop button),
      // these files are kept and the build can be continued.
      if (runId && written.length > 0) {
        await prisma.run.update({
          where: { id: runId },
          data: { files: next, ...(plan ? { plan: JSON.parse(JSON.stringify(plan)) } : {}) },
        });
      }

      return { files: next, problems, plan };
    });

    if (!result) return "Error: could not write the files.";
    network.state.data.files = result.files;
    if (result.plan) network.state.data.plan = result.plan;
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
