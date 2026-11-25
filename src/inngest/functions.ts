import { inngest } from "./client";
import { runWithProvider, type Provider } from "./ai-providers";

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
