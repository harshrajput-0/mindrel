import { serve } from "inngest/next";
import { inngest } from "@/inngest/client";
import { helloWorld, onboardUser, runPrompt, createNextjsSandbox } from "@/inngest/functions";
import { codeAgentFunction } from "@/inngest/agent/function";

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [helloWorld, onboardUser, runPrompt, createNextjsSandbox, codeAgentFunction],
});



// import { serve } from "inngest/next";
// import { inngest } from "@/inngest/client";


// export const { GET, POST, PUT } = serve({
//     client: inngest,
//     functions: [

//     ]
// });