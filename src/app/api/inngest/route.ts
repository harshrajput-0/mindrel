import { serve } from "inngest/next";
import { inngest } from "@/inngest/client";
import { helloWorld, onboardUser, runPrompt, createNextjsSandbox } from "@/inngest/functions";
import { codeAgentFunction } from "@/inngest/agent/function";
import { goLiveFunction } from "@/inngest/agent/go-live";

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [
    helloWorld,
    onboardUser,
    runPrompt,
    createNextjsSandbox,
    codeAgentFunction,
    goLiveFunction,
  ],
});
