import { NonRetriableError } from "inngest";
import { createState } from "@inngest/agent-kit";
import { inngest } from "../client";
import { prisma } from "@/lib/prisma";
import { isModelId } from "@/lib/data/models";
import { buildApp, createNextjsDockerSandboxSteps, goLiveSandboxSteps } from "@/lib/sandbox";
import { onlySafeFiles } from "@/lib/files";
import { findMissingPackages, addPackagesToPackageJson } from "@/lib/imports";
import { getStarterFiles } from "@/lib/starters";
import { toViteProject } from "@/lib/vite-project";
import { MAX_REPAIR_ROUNDS, TOOL_OUTPUT_MAX_CHARS } from "@/lib/constants";
import { createCodeNetwork } from "./code-agent";
import { finishStep, markLiveFailed, startStep, trackStep } from "./steps";
import type { AgentState } from "./type";

// Runs `npm run build` and records it as a step (a failing build is a normal result here)
async function buildAsStep(runId: string, sandboxId: string, label: string) {
  const stepId = await startStep(runId, label);
  const result = await buildApp(sandboxId);
  await finishStep(stepId, result.ok ? "done" : "error", result.tail);
  return result;
}

// PHASE 2: "go live". Puts the saved files into a fresh sandbox, installs, builds,
// lets the agent repair ONLY what is broken, then starts the server for the preview.
//
// The run was already marked liveStatus "running" by whoever sent the event
// (the go-live route, or phase 1 when "Live sandbox" is on). That is what makes
// a double click safe: only one caller can win that change.
export const goLiveFunction = inngest.createFunction(
  {
    id: "go-live",
    triggers: { event: "code-agent/go-live" },
    // One go-live at a time for the same run
    concurrency: { limit: 1, key: "event.data.runId" },
    // Without this a failed npm install would be tried again and again (4 minutes each)
    retries: 1,
    // The preview card must never hang on "running" if the function dies
    onFailure: async ({ event, error, step }) => {
      const runId: string | undefined = event.data.event.data.runId;
      await step.run("mark-live-failed", () => markLiveFailed(runId, error.message));
    },
  },
  async ({ event, step }) => {
    const runId: string = event.data.runId;

    try {
      // 1. Check the run and load its files
      const run = await step.run("load-run", async () => {
        const r = await prisma.run.findUnique({ where: { id: runId } });
        // Only a finished build, with an owner, that is marked "running". Anything else does nothing.
        if (!r || !r.ownerId || r.status !== "done" || r.liveStatus !== "running") return null;
        // Only Next.js apps and React apps (as a real Vite project) can go live
        if (r.kind !== "next" && r.kind !== "react") return null;
        const saved = onlySafeFiles((r.files ?? {}) as Record<string, string>);
        return {
          kind: r.kind === "react" ? ("react" as const) : ("next" as const),
          modelId: r.modelId,
          sandboxId: r.sandboxId,
          // Next.js: the starter files are already inside Run.files. The starter is merged in only as a safety net.
          files: r.kind === "next" ? { ...getStarterFiles("next"), ...saved } : saved,
        };
      });
      if (!run) return { skipped: true };
      if (!isModelId(run.modelId)) throw new NonRetriableError(`Unknown model: ${run.modelId}`);
      const modelId = run.modelId;
      const kind = run.kind;
      let files = run.files;

      // A React app only has App.jsx and its components. Add the files a real Vite project needs.
      if (kind === "react") {
        const project = await step.run("add-project-files", () =>
          trackStep(
            runId,
            "Adding project files",
            async () => toViteProject(files),
            (p) => (p.added.length ? p.added.join(", ") : "already there"),
          ),
        );
        files = project.files;
      }

      // 2. Use the sandbox of this run if it is still alive, otherwise make a new one
      const oldSandboxId = run.sandboxId;
      const oldIsAlive = oldSandboxId
        ? await step.run("check-sandbox", () => createNextjsDockerSandboxSteps.reuse(oldSandboxId))
        : false;

      let sandboxId: string;
      if (oldSandboxId && oldIsAlive) {
        sandboxId = oldSandboxId;
      } else {
        sandboxId = await step.run("create-sandbox", () =>
          trackStep(
            runId,
            "Creating sandbox",
            async () => {
              const { sandboxId: id } = await createNextjsDockerSandboxSteps.create();
              await prisma.run.update({ where: { id: runId }, data: { sandboxId: id } });
              return id;
            },
            (id) => `sandbox: ${id}`,
          ),
        );
      }

      // 3. Safety net: add packages the code imports but package.json does not list
      const scan = await step.run("scan-imports", async () => {
        const added = findMissingPackages(files);
        const packageJson = addPackagesToPackageJson(files["package.json"] ?? "", added);
        if (packageJson) {
          await trackStep(
            runId,
            "Adding missing packages",
            async () => {},
            () => added.join(", "),
          );
        }
        return { packageJson };
      });
      if (scan.packageJson) files = { ...files, "package.json": scan.packageJson };

      // 4. Write all files, then install
      await step.run("write-files", () =>
        trackStep(
          runId,
          "Writing files to sandbox",
          () => goLiveSandboxSteps.writeFiles(sandboxId, files),
          () => `${Object.keys(files).length} files`,
        ),
      );

      await step.run("install", () =>
        trackStep(runId, "Installing packages", async () => {
          try {
            await goLiveSandboxSteps.installPackages(sandboxId);
          } catch (e) {
            // Installing again will not help, so do not retry
            const output =
              (e as { stderr?: string; stdout?: string }).stderr || (e as Error).message;
            throw new NonRetriableError(
              `npm install failed:\n${output.slice(-TOOL_OUTPUT_MAX_CHARS)}`,
            );
          }
        }),
      );

      // 5. Build. If it fails, the agent fixes ONLY what is broken (max 3 rounds)
      let build = await step.run("build-0", () =>
        buildAsStep(runId, sandboxId, "Building the app"),
      );
      let rounds = 0;

      while (!build.ok && rounds < MAX_REPAIR_ROUNDS) {
        rounds += 1;
        const round = rounds;

        // The sandbox must stay alive while the agent works
        const markerId = await step.run(`repair-start-${round}`, async () => {
          const alive = await createNextjsDockerSandboxSteps.reuse(sandboxId);
          if (!alive) throw new NonRetriableError("The sandbox expired. Please try again.");
          return startStep(runId, `Fixing build errors (round ${round} of ${MAX_REPAIR_ROUNDS})`);
        });

        const state = createState<AgentState>({
          sandboxId,
          summary: "",
          files: { ...files },
          runId,
        });
        const prompt =
          `These files already exist in the project: ${Object.keys(files).join(", ")}.\n` +
          `The build failed with the output below. Fix ONLY what is broken. ` +
          `Do not redesign, rename, or rewrite working code. Finish by running the build.\n\n` +
          `Build output (last lines):\n\`\`\`\n${build.tail.slice(-TOOL_OUTPUT_MAX_CHARS)}\n\`\`\``;

        const result = await createCodeNetwork(modelId, "sandbox", kind).run(prompt, { state });
        files = { ...files, ...result.state.data.files };

        await step.run(`repair-end-${round}`, () => finishStep(markerId, "done"));
        build = await step.run(`build-${round}`, () =>
          buildAsStep(runId, sandboxId, `Building again (after round ${round})`),
        );
      }

      if (!build.ok) {
        throw new NonRetriableError(
          `The build still fails after ${MAX_REPAIR_ROUNDS} fix attempts. Last error:\n${build.tail}`,
        );
      }

      // 6. Start the server (the build above already passed) and get the preview address
      await step.run("start-server", async () => {
        const alive = await createNextjsDockerSandboxSteps.reuse(sandboxId);
        if (!alive) throw new NonRetriableError("The sandbox expired. Please try again.");
        await trackStep(runId, "Starting server", () =>
          createNextjsDockerSandboxSteps.startServer(sandboxId, {
            build: false,
            runner: kind === "react" ? "vite" : "next",
          }),
        );
      });
      const url = await step.run("get-preview-url", () =>
        trackStep(
          runId,
          "Getting preview address",
          () => createNextjsDockerSandboxSteps.getPreviewUrl(sandboxId),
          (u) => u,
        ),
      );

      // 7. If the agent changed anything in the sandbox, copy it back so the saved files match
      const savedFiles =
        rounds > 0
          ? await step.run("sync-files", () => goLiveSandboxSteps.readFilesBack(sandboxId, files))
          : files;

      // 8. Done
      await step.run("save-live", () =>
        prisma.run.update({
          where: { id: runId },
          data: {
            mode: "sandbox",
            liveStatus: "done",
            liveUrl: url,
            liveError: null,
            sandboxId,
            files: savedFiles,
          },
        }),
      );

      return { url };
    } catch (e) {
      // Whatever went wrong, show it in the preview card with a "Try again" button
      const message = e instanceof Error ? e.message : "Something went wrong.";
      await step.run("save-live-error", () => markLiveFailed(runId, message));
    }
  },
);
