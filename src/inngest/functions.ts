import { inngest } from "./client";
import { runWithProvider, type Provider } from "./ai-providers";

import { prisma } from "@/lib/db";
import { cloudinary } from "@/lib/storage/cloudinary";
import { ACCOUNT_DELETED_EVENT, ORPHAN_AGE_MS } from "@/lib/constants";

import { deleteManyFromCloudinary, type CloudinaryFile } from "@/lib/storage/delete";
import { killSandboxes } from "@/lib/sandbox/e2b";

interface AccountDeletedData {
  files: CloudinaryFile[];
  sandboxIds: string[];
}

export const helloWorld = inngest.createFunction(
  {
    id: "hello-world",
    triggers: { event: "test/hello.world" },
  },
  async ({ event, step, runId }) => {
    const { name, email } = event.data;

    await step.run("say-hello", async () => {
      return `Hello, ${name ?? "world"} <${email}>! (run: ${runId})`;
    });

    return { message: "Hello World function ran successfully", email };
  },
);

// Demonstrates chained steps with independent retries.
// Completed steps are cached and skipped on retry.
export const onboardUser = inngest.createFunction(
  {
    id: "onboard-user",
    triggers: { event: "app/user.signup" },
  },
  async ({ event, step, runId }) => {
    const { email, name } = event.data;

    // Step 1: create a user record (dummy logic for now)
    const user = await step.run("create-user-record", async () => {
      return {
        id: `user_${Date.now()}`,
        email,
        name: name ?? "there",
      };
    });

    // Step 2: send a welcome email (dummy logic for now)
    const emailResult = await step.run("send-welcome-email", async () => {
      return {
        sentTo: user.email,
        subject: `Welcome, ${user.name}!`,
      };
    });

    // Step 3: wait a bit, then log a follow-up step
    // Pauses execution without blocking server resources.
    await step.sleep("wait-before-followup", "1m");

    const followUp = await step.run("log-followup", async () => {
      return `Follow-up scheduled for ${user.email} (run: ${runId})`;
    });

    return {
      message: "Onboarding flow completed",
      user,
      emailResult,
      followUp,
    };
  },
);

// Runs a prompt against whichever provider the caller picks: "groq",
// "openrouter", or "gemini". Trigger with an event like:
// {
//   "name": "ai/prompt.run",
//   "data": {
//     "provider": "groq" | "openrouter" | "gemini",
//     "prompt": "...",
//     "model": "optional override, e.g. a different Groq model id"
//   }
// }
export const runPrompt = inngest.createFunction(
  {
    id: "run-prompt",
    triggers: { event: "ai/prompt.run" },
  },
  async ({ event, step }) => {
    const { provider, prompt, model } = event.data as {
      provider: Provider;
      prompt: string;
      model?: string;
    };

    const text = await runWithProvider(step, provider, prompt, { model });

    return { provider, model: model ?? null, text };
  },
);

import { createNextjsDockerSandboxSteps } from "@/lib/sandbox";

// Spins up a Docker-enabled E2B sandbox, scaffolds a Next.js app inside it,
// builds + runs it in Docker, and returns the public preview URL.
// Trigger with an event like:
// {
//   "name": "sandbox/nextjs.create",
//   "data": {}
// }
export const createNextjsSandbox = inngest.createFunction(
  {
    id: "create-nextjs-sandbox",
    triggers: { event: "sandbox/nextjs.create" },
  },
  async ({ step }) => {
    const { sandboxId } = await step.run("create-sandbox", async () =>
      createNextjsDockerSandboxSteps.create(),
    );

    await step.run("scaffold-nextjs-app", async () =>
      createNextjsDockerSandboxSteps.scaffold(sandboxId),
    );

    await step.run("build-docker-image", async () =>
      createNextjsDockerSandboxSteps.buildImage(sandboxId),
    );

    await step.run("run-docker-container", async () =>
      createNextjsDockerSandboxSteps.runContainer(sandboxId),
    );

    const url = await step.run("get-preview-url", async () =>
      createNextjsDockerSandboxSteps.getPreviewUrl(sandboxId),
    );

    return { sandboxId, url };
  },
);

export const cleanupOrphanedAttachments = inngest.createFunction(
  { id: "cleanup-orphaned-attachments", triggers: { cron: "0 3 * * *" } }, // 03:00 UTC daily
  async ({ step }) => {
    const orphans = await step.run("find-orphaned-chat-files", async () => {
      const cutoff = new Date(Date.now() - ORPHAN_AGE_MS);
      return prisma.chatFile.findMany({
        where: { chatId: null, createdAt: { lt: cutoff } },
        select: { id: true, publicId: true, resourceType: true },
        take: 200, // one run clears up to 200; anything left over is picked up tomorrow
      });
    });

    if (orphans.length === 0) {
      return { found: 0, deleted: 0 };
    }

    // Processes the batch as one retryable step instead of individual files to handle Cloudinary failures safely
    const destroyed = await step.run("destroy-from-cloudinary", async () => {
      const settled = await Promise.allSettled(
        orphans.map((f) =>
          cloudinary.uploader.destroy(f.publicId, {
            resource_type: f.resourceType as "image" | "video" | "raw",
          }),
        ),
      );

      return orphans.filter((_, i) => settled[i].status === "fulfilled").map((f) => f.id);
    });

    const { count } = await step.run("delete-chat-file-rows", async () => {
      if (destroyed.length === 0) return { count: 0 };
      return prisma.chatFile.deleteMany({ where: { id: { in: destroyed } } });
    });

    // Keeps failed deletions in the database so the next daily run can retry them.
    return { found: orphans.length, deleted: count };
  },
);

// Runs after someone deletes their account. The database rows are already gone, so this removes
// what lives elsewhere: uploaded files and the profile picture (Cloudinary), and live sandboxes (E2B).
// Each step retries on its own, and finished steps are skipped on a retry.
export const cleanupDeletedAccount = inngest.createFunction(
  { id: "cleanup-deleted-account", triggers: { event: ACCOUNT_DELETED_EVENT } },
  async ({ event, step }) => {
    const { files, sandboxIds } = event.data as AccountDeletedData;

    await step.run("delete-files-from-cloudinary", async () => {
      const failed = await deleteManyFromCloudinary(files);
      // Throwing makes Inngest try this step again. Files already deleted count as done.
      if (failed > 0) throw new Error(`${failed} file(s) could not be deleted from Cloudinary`);
    });

    const stopped = await step.run("stop-sandboxes", () => killSandboxes(sandboxIds));

    return { files: files.length, sandboxesStopped: stopped };
  },
);
