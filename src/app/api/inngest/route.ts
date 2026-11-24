import { serve } from "inngest/next";
import { inngest } from "@/inngest/client";
import { helloWorld, onboardUser, runPrompt } from "@/inngest/functions";

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [helloWorld, onboardUser, runPrompt],
});



// import { serve } from "inngest/next";
// import { inngest } from "@/inngest/client";


// export const { GET, POST, PUT } = serve({
//     client: inngest,
//     functions: [

//     ]
// });