import { serve } from "inngest/next";
import { inngest } from "@/inngest/client";
import { helloWorld, onboardUser, runPrompt, createNextjsSandbox } from "@/inngest/functions";

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [helloWorld, onboardUser, runPrompt, createNextjsSandbox],
});



// import { serve } from "inngest/next";
// import { inngest } from "@/inngest/client";


// export const { GET, POST, PUT } = serve({
//     client: inngest,
//     functions: [

//     ]
// });