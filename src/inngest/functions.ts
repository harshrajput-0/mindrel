import { inngest } from "./client";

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
  }
);

// Example function showing multiple chained steps.
// Each step.run() is tracked independently by Inngest: if the function
// fails after step 2, for example, step 1's result is cached and won't
// be re-executed on retry — only the remaining steps run again.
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
    // step.sleep() pauses the function durably — Inngest handles the
    // wait outside of your server, so this doesn't block any resources.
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
  }
);