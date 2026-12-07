import { z } from "zod";
import { inngest } from "@/inngest/client";
import { prisma } from "@/lib/prisma";
import { isModelId } from "@/lib/data/models";
import { decideMode, wantsNewApp } from "@/lib/chat-router";
import { CHAT_SYSTEM, streamModel } from "@/lib/llm";
import type { ChatEvent } from "@/lib/chat-events";

// export const dynamic = "force-dynamic";

const bodySchema = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string() }))
    .min(1),
  modelId: z.string(),
  hasApp: z.boolean(), // was an app already built in this chat?
  previousRunId: z.string().optional(),
});

// The browser sends the conversation. We answer with a stream of events
// (Server-Sent Events): first the mode, then thoughts and text as they arrive.
export async function POST(req: Request) {
  const parsed = bodySchema.safeParse(await req.json());
  if (!parsed.success) {
    return Response.json({ error: "Bad request" }, { status: 400 });
  }

  const { messages, hasApp } = parsed.data;
  const modelId = parsed.data.modelId;
  if (!isModelId(modelId)) {
    return Response.json({ error: "Unknown model" }, { status: 400 });
  }

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      // Sends one event to the browser
      const send = (event: ChatEvent) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
      };

      try {
        const mode = await decideMode(messages, hasApp);
        if (req.signal.aborted) return; // the user pressed stop already

        if (mode === "build") {
          // Save a "running" Run and start the agent in the background
          const prompt = messages[messages.length - 1].content;
          // Keep building on the same app (and sandbox) unless the user asks for a new one
          const previousRunId =
            parsed.data.previousRunId && !wantsNewApp(prompt)
              ? parsed.data.previousRunId
              : undefined;

          const run = await prisma.run.create({ data: { prompt, modelId, previousRunId } });
          await inngest.send({
            name: "code-agent/run",
            data: { runId: run.id, prompt, modelId, previousRunId },
          });
          send({ type: "mode", mode: "build", runId: run.id });
        } else {
          send({ type: "mode", mode: "chat" });
          for await (const part of streamModel(modelId, messages, CHAT_SYSTEM, req.signal)) {
            send(part);
          }
        }
      } catch (err) {
        // If the user closed the page, nobody is listening anymore
        if (!req.signal.aborted) {
          const message = err instanceof Error ? err.message : "Something went wrong.";
          send({ type: "error", message });
        }
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
    },
  });
}
