import { z } from "zod";
import { inngest } from "@/inngest/client";
import { prisma } from "@/lib/prisma";
import { isModelId, supportsTask } from "@/lib/data/models";
import { findFileProblem } from "@/lib/file-check";
import { GEMINI_FILE_PREFIX } from "@/lib/gemini-files";
import { decideMode, wantsNewApp } from "@/lib/chat-router";
import { parseBuildCommand } from "@/lib/build-command";
import { CHAT_SYSTEM, streamModel } from "@/lib/llm";
import { searchWeb, extractPages, resultsToPrompt, pagesToPrompt } from "@/lib/tavily";
import { wantsWebSearch, makeSearchQuery, findUrls } from "@/lib/web-search";
import type { ChatEvent } from "@/lib/chat-events";
import { getOrCreateOwner } from "@/lib/owner";
import { parseResearchCommand } from "@/lib/research-command";
import { searchExa, findSimilarExa } from "@/lib/exa";
import { detectKind, isProjectKind, type ProjectKind } from "@/lib/kind";

// export const dynamic = "force-dynamic";

// A file that was uploaded first (see /api/upload)
const attachmentSchema = z.object({
  name: z.string(),
  mimeType: z.string(),
  kind: z.enum(["image", "audio", "video", "pdf", "office", "text"]),
  // Only addresses of files stored at Google are accepted
  fileUri: z.string().startsWith(GEMINI_FILE_PREFIX).optional(),
  text: z.string().optional(),
});

const bodySchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string(),
        attachments: z.array(attachmentSchema).max(10).optional(),
      }),
    )
    .min(1),
  modelId: z.string(), // the chat model
  codingModelId: z.string().optional(), // the model for builds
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

  const { hasApp } = parsed.data;
  // "/build make a todo app": the command starts a build. The agent only sees the text after it.
  const command = parseBuildCommand(parsed.data.messages[parsed.data.messages.length - 1].content);
  const messages = command.isBuild
    ? [...parsed.data.messages.slice(0, -1), { role: "user" as const, content: command.prompt }]
    : parsed.data.messages;
  // "/research ...": search with Exa and show the results as they are. No AI model is used.
  const research = parseResearchCommand(
    parsed.data.messages[parsed.data.messages.length - 1].content,
  );
  const modelId = parsed.data.modelId;
  if (!isModelId(modelId) || !supportsTask(modelId, "chat")) {
    return Response.json({ error: "Unknown model" }, { status: 400 });
  }
  // Builds use the coding model the user picked (the chat model if none was sent)
  const codingModelId = parsed.data.codingModelId ?? modelId;
  if (!isModelId(codingModelId) || !supportsTask(codingModelId, "coding")) {
    return Response.json({ error: "Unknown coding model" }, { status: 400 });
  }

  // Files are only read in normal chat, and only by a model that can read them
  if (!command.isBuild && !research.isResearch) {
    for (const m of messages) {
      const problem = findFileProblem(
        (m.attachments ?? []).map((a) => ({ name: a.name, type: a.mimeType })),
        modelId,
      );
      if (problem) return Response.json({ error: problem }, { status: 400 });
    }
  }

  // Who is this? (an anonymous browser id; a new cookie is sent below if there was none)
  const { ownerId, setCookie } = await getOrCreateOwner();

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      // Sends one event to the browser
      const send = (event: ChatEvent) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
      };

      try {
        if (command.isBuild && !command.prompt) {
          send({
            type: "error",
            message: "Add a description after /build, for example: /build a pricing page.",
          });
          return;
        }

        if (research.isResearch) {
          if (!research.query) {
            send({
              type: "error",
              message: "Add what to search for, for example: /research RAG evaluation methods.",
            });
            return;
          }
          send({ type: "mode", mode: "research" });
          const started = Date.now();
          const { results, cost } = research.similarTo
            ? await findSimilarExa(research.similarTo, req.signal)
            : await searchExa(research.query, req.signal);
          send({
            type: "research",
            query: research.similarTo ?? research.query,
            similarTo: research.similarTo,
            results,
            ms: Date.now() - started,
            cost,
          });
          return;
        }

        // Chat is the default. Only "/build" starts a build, unless AUTO_BUILD=true (the old automatic routing).
        const mode = command.isBuild
          ? "build"
          : process.env.AUTO_BUILD === "true"
            ? await decideMode(messages, hasApp)
            : "chat";
        if (req.signal.aborted) return; // the user pressed stop already

        if (mode === "build") {
          // Save a "running" Run and start the agent in the background
          const prompt = messages[messages.length - 1].content;
          // Keep building on the same app unless the user asks for a new one.
          // The browser sends this id, so only accept a run that belongs to this owner.
          let previousRunId =
            parsed.data.previousRunId && !wantsNewApp(prompt)
              ? parsed.data.previousRunId
              : undefined;
          // What kind of project is it? A follow-up keeps the kind it has. A new app is a plain
          // website unless the prompt says React or Next.js / full stack.
          const asked = detectKind(prompt);
          let previousKind: ProjectKind | null = null;
          if (previousRunId) {
            const mine = await prisma.run.findFirst({
              where: { id: previousRunId, ownerId },
              select: { id: true, kind: true },
            });
            const kindBefore = mine && isProjectKind(mine.kind) ? mine.kind : null;
            if (!kindBefore || (asked && asked !== kindBefore)) {
              // Not yours, or the prompt asks for a different kind: start a new app
              previousRunId = undefined;
            } else {
              previousKind = kindBefore;
            }
          }
          const kind: ProjectKind = previousKind ?? asked ?? "static";

          const run = await prisma.run.create({
            data: { prompt, modelId: codingModelId, previousRunId, ownerId, kind },
          });
          await inngest.send({
            name: "code-agent/run",
            data: { runId: run.id, prompt, modelId: codingModelId, previousRunId, kind },
          });
          send({ type: "mode", mode: "build", runId: run.id });
        } else {
          send({ type: "mode", mode: "chat" });

          // Web access: read pasted links, or search the web if the user asked for it
          const latest = messages[messages.length - 1].content;
          const urls = findUrls(latest);
          let system = CHAT_SYSTEM;

          if (urls.length > 0 || wantsWebSearch(latest)) {
            try {
              if (urls.length > 0) {
                // 1) The user pasted a link -> read that page
                send({ type: "search", query: urls[0].replace(/^https?:\/\//, ""), kind: "read" });
                const pages = await extractPages(urls, req.signal);
                send({
                  type: "sources",
                  sources: pages.map((p) => ({ title: p.title, url: p.url })),
                });
                system += pagesToPrompt(pages);
              } else {
                // 2) The user asked to search the web -> search
                const query = await makeSearchQuery(messages);
                send({ type: "search", query, kind: "search" });
                const results = await searchWeb(query, req.signal);
                send({
                  type: "sources",
                  sources: results.map((r) => ({ title: r.title, url: r.url })),
                });
                system += resultsToPrompt(results);
              }
            } catch (err) {
              if (req.signal.aborted) return;
              console.error("Web access failed:", err);
              system += "\n\nReading the web failed. Tell the user you could not do it right now.";
            }
          }

          for await (const part of streamModel(modelId, messages, system, req.signal)) {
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

  const headers = new Headers({
    "Content-Type": "text/event-stream; charset=utf-8",
    "Cache-Control": "no-cache, no-transform",
  });
  if (setCookie) headers.append("Set-Cookie", setCookie);

  return new Response(stream, { headers });
}
