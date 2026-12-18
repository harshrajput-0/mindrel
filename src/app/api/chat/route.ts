import { z } from "zod";
import { inngest } from "@/inngest/client";
import { prisma, getOrCreateOwner, saveExchange } from "@/lib/db";
import { isModelId, supportsTask, findFileProblem } from "@/lib/models";
import {
  GEMINI_FILE_PREFIX,
  decideMode,
  wantsNewApp,
  CHAT_SYSTEM,
  streamModel,
  searchWeb,
  extractPages,
  resultsToPrompt,
  pagesToPrompt,
  wantsWebSearch,
  makeSearchQuery,
  findUrls,
  searchExa,
  findSimilarExa,
} from "@/lib/ai";
import { parseBuildCommand, parseResearchCommand, makeTitle } from "@/lib/chat";
import type { ChatEvent, SourceLink } from "@/lib/chat";
import { detectKind, isProjectKind, type ProjectKind } from "@/lib/project";

// A file that was uploaded first (see /api/upload)
const attachmentSchema = z.object({
  name: z.string(),
  mimeType: z.string(),
  kind: z.enum(["image", "audio", "video", "pdf", "office", "text"]),
  // Only addresses of files stored at Google are accepted
  fileUri: z.string().startsWith(GEMINI_FILE_PREFIX).optional(),
  text: z.string().optional(),
  // Used by Part 4 (Cloudinary). Harmless before that.
  fileId: z.string().optional(),
  bytes: z.number().optional(),
});

const bodySchema = z.object({
  chatId: z.string().uuid(), // required: every message belongs to a chat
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

  const { hasApp, chatId } = parsed.data;
  const lastMessage = parsed.data.messages[parsed.data.messages.length - 1];

  // "/build make a todo app": the command starts a build. The agent only sees the text after it.
  const command = parseBuildCommand(lastMessage.content);
  const messages = command.isBuild
    ? [...parsed.data.messages.slice(0, -1), { role: "user" as const, content: command.prompt }]
    : parsed.data.messages;
  // "/research ...": search with Exa and show the results as they are. No AI model is used.
  const research = parseResearchCommand(lastMessage.content);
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

  // The chat id comes from the URL. If that chat already exists it must be yours.
  // (A chat that does not exist yet is fine: it is created when the first reply is saved.)
  const existingChat = await prisma.chat.findUnique({
    where: { id: chatId },
    select: { ownerId: true },
  });
  if (existingChat && existingChat.ownerId !== ownerId) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      // ---- What the browser is shown is also what we save ----
      let replyKind: "chat" | "research" | "build" = "chat";
      let answer = "";
      let thought = "";
      let runId: string | undefined;
      let sources: SourceLink[] | undefined;
      let search: { query: string; kind: "search" | "read" } | undefined;
      let researchData: Record<string, unknown> | undefined;
      let saved = false;

      // Sends one event to the browser (and remembers it for saving)
      const send = (event: ChatEvent) => {
        if (event.type === "mode") {
          replyKind = event.mode;
          if (event.mode === "build") runId = event.runId;
        }
        if (event.type === "text") answer += event.text;
        if (event.type === "thought") thought += event.text;
        if (event.type === "sources") sources = event.sources;
        if (event.type === "search") search = { query: event.query, kind: event.kind };
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
      };

      // Saves the user message + the answer, once.
      // Called BEFORE the build/research events are sent (the browser refreshes the sidebar
      // when it sees them) and again in `finally` for normal chat replies.
      const persist = async () => {
        if (saved) return;
        const nothingToSave = replyKind === "build" ? !runId : !answer && !researchData;
        if (nothingToSave) return; // an error before any answer: save nothing, so "Try again" stays clean
        saved = true;

        await saveExchange({
          chatId,
          ownerId,
          userText: lastMessage.content, // the original text, with "/build" if it was there
          attachments: (lastMessage.attachments ?? []).map((a) => ({
            ...a,
            uploadedAt: Date.now(),
          })),
          assistant: {
            content: replyKind === "build" ? "" : answer, // a build's text comes from its Run
            runId,
            data: JSON.parse(
              JSON.stringify({
                kind: replyKind,
                modelId: replyKind === "build" ? codingModelId : modelId,
                thought: thought || undefined,
                sources,
                searchQuery: search?.query,
                searchKind: search?.kind,
                research: researchData,
                stopped: req.signal.aborted || undefined,
                title: replyKind === "build" ? makeTitle(lastMessage.content) : undefined,
              }),
            ),
          },
        }).catch((err) => console.error("Could not save the chat:", err));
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

          const found = {
            query: research.similarTo ?? research.query,
            similarTo: research.similarTo,
            results,
            ms: Date.now() - started,
            cost,
          };
          researchData = found;
          await persist(); // save first, then tell the browser
          send({ type: "research", ...found });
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
          const projectKind: ProjectKind = previousKind ?? asked ?? "static";

          const run = await prisma.run.create({
            data: { prompt, modelId: codingModelId, previousRunId, ownerId, kind: projectKind },
          });
          await inngest.send({
            name: "code-agent/run",
            data: {
              runId: run.id,
              prompt,
              modelId: codingModelId,
              previousRunId,
              kind: projectKind,
            },
          });

          // Remember the run, save the exchange, THEN tell the browser
          replyKind = "build";
          runId = run.id;
          await persist();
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
        // Normal chat replies are saved here (also when the user pressed stop: the partial text is kept).
        // A no-op for builds and research, which were saved above.
        await persist();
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
