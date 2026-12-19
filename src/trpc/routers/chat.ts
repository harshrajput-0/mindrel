import { z } from "zod";
import { randomBytes } from "node:crypto";
import { TRPCError } from "@trpc/server";
import { baseProcedure, createTRPCRouter } from "../init";
import { loadChatMessages, prisma } from "@/lib/db";
import { makeTitle } from "@/lib/chat";
import { isProjectKind, isPlan, planProgress } from "@/lib/project";
import { MAX_RESUMES } from "@/lib/constants";
import { cloudinaryUrl } from "@/lib/storage";

// A visitor with no cookie yet has no chats (the cookie is made on the first message)
const ownerProcedure = baseProcedure.use(({ ctx, next }) => {
  if (!ctx.ownerId) throw new TRPCError({ code: "NOT_FOUND" });
  return next({ ctx: { ...ctx, ownerId: ctx.ownerId } });
});

const chatIdInput = z.object({ chatId: z.string().min(1).max(64) });

export const chatRouter = createTRPCRouter({
  // The chat asks every second or two: "how is the build going?"
  // (Sending messages happens in src/app/api/chat/route.ts so it can stream.)
  getRun: baseProcedure.input(z.object({ runId: z.string() })).query(async ({ input, ctx }) => {
    const run = await prisma.run.findUnique({ where: { id: input.runId } });
    if (!run) throw new TRPCError({ code: "NOT_FOUND" });

    // A run that belongs to someone else looks like it does not exist.
    // Old runs have no owner: they can still be opened (view only).
    const isOldRun = run.ownerId === null;
    if (!isOldRun && run.ownerId !== ctx.ownerId) throw new TRPCError({ code: "NOT_FOUND" });

    const steps = await prisma.runStep.findMany({
      where: { runId: input.runId },
      orderBy: { id: "asc" },
    });

    const seconds = run.finishedAt
      ? Math.round((run.finishedAt.getTime() - run.createdAt.getTime()) / 1000)
      : null;

    const toStep = (s: (typeof steps)[number]) => ({
      id: s.id,
      label: s.label,
      detail: s.detail,
      status: s.status as "running" | "done" | "error",
    });

    // Old runs were built in a sandbox the old way: they are live, at their old address.
    const liveStatus = (isOldRun ? "done" : run.liveStatus) as
      "idle" | "running" | "done" | "error";
    const liveUrl = run.liveUrl ?? (isOldRun ? run.url : null);

    // The steps of "go live" are the ones created after phase 1 finished
    const liveSteps = run.finishedAt
      ? steps.filter((s) => s.createdAt.getTime() > run.finishedAt!.getTime()).map(toStep)
      : [];

    // The plan with what is done so far (worked out from the files)
    const files = (run.files ?? {}) as Record<string, string>;
    const plan = isPlan(run.plan) ? planProgress(run.plan, files) : null;

    return {
      status: run.status,
      kind: isProjectKind(run.kind) ? run.kind : ("next" as const),
      summary: run.summary,
      error: run.error,
      seconds,
      files,
      steps: steps.map(toStep),
      liveStatus,
      liveUrl,
      liveError: run.liveError,
      liveSteps,
      canManage: !isOldRun, // only runs with an owner can be zipped or sent live
      plan,
      // A stopped or failed build with files saved can be continued (a limited number of times)
      canContinue: !isOldRun && run.status === "incomplete" && run.resumeCount < MAX_RESUMES,
    };
  }),

  //
  //
  //
  //
  // SIDEBAR:
  list: baseProcedure.query(async ({ ctx }) => {
    if (!ctx.ownerId) return { pinned: [], recent: [] };

    const select = { id: true, title: true, pinned: true } as const;
    const [pinned, recent] = await Promise.all([
      prisma.chat.findMany({
        where: { ownerId: ctx.ownerId, pinned: true },
        orderBy: { pinnedAt: "desc" },
        select,
      }),

      prisma.chat.findMany({
        where: { ownerId: ctx.ownerId, pinned: false },
        orderBy: { lastMessageAt: "desc" },
        take: 100, // PINNED are fetch seperately
        select,
      }),
    ]);
    return { pinned, recent };
  }),

  //
  //
  //
  //
  // Title can share state for header, null = chat not saved yet (a new chat)
  meta: baseProcedure.input(chatIdInput).query(({ input, ctx }) => {
    if (!ctx.ownerId) return null;

    return prisma.chat.findFirst({
      where: { id: input.chatId, ownerId: ctx.ownerId },
      select: { title: true, pinned: true, shareToken: true },
    });
  }),

  //
  //
  //
  //
  // The conversation for /chat/[chatId]. null = new chat, not saved yet
  get: baseProcedure.input(chatIdInput).query(async ({ input, ctx }) => {
    const chat = await prisma.chat.findUnique({
      where: { id: input.chatId },
      select: { id: true, ownerId: true },
    });

    if (!chat) return null;
    if (chat.ownerId !== ctx.ownerId) throw new TRPCError({ code: "NOT_FOUND" });
    return { messages: await loadChatMessages(chat.id, { isOwner: true }) };
  }),

  rename: ownerProcedure
    .input(chatIdInput.extend({ title: z.string().trim().min(1).max(80) }))
    .mutation(async ({ input, ctx }) => {
      // ownerId is inside the query, so nobody can rename someone else's chat
      const { count } = await prisma.chat.updateMany({
        where: { id: input.chatId, ownerId: ctx.ownerId },
        data: { title: input.title },
      });
      if (count === 0) throw new TRPCError({ code: "NOT_FOUND" });
    }),

  setPinned: ownerProcedure
    .input(chatIdInput.extend({ pinned: z.boolean() }))
    .mutation(async ({ input, ctx }) => {
      const { count } = await prisma.chat.updateMany({
        where: { id: input.chatId, ownerId: ctx.ownerId },
        data: { pinned: input.pinned, pinnedAt: input.pinned ? new Date() : null },
      });

      if (count === 0) throw new TRPCError({ code: "NOT_FOUND" });
    }),

  remove: ownerProcedure.input(chatIdInput).mutation(async ({ input, ctx }) => {
    const chat = await prisma.chat.findFirst({
      where: { id: input.chatId, ownerId: ctx.ownerId },
      select: { runs: { select: { id: true } } },
    });

    if (!chat) throw new TRPCError({ code: "NOT_FOUND" });

    await prisma.$transaction([
      // RunStep has no relation to run, so it will be left. Delete it by hand
      prisma.runStep.deleteMany({
        where: { runId: { in: chat.runs.map((r) => r.id) } },
      }),
      // Cascade: Delete messages and runs
      prisma.chat.delete({ where: { id: input.chatId } }),
    ]);
  }),

  //
  // HEADER FILES
  files: ownerProcedure.input(chatIdInput).query(async ({ input, ctx }) => {
    const chat = await prisma.chat.findFirst({
      where: { id: input.chatId, ownerId: ctx.ownerId },
      select: {
        messages: {
          where: { role: "user" },
          orderBy: { createdAt: "asc" },
          select: { id: true, createdAt: true },
        },

        runs: {
          orderBy: { createdAt: "asc" },
          select: { id: true, prompt: true, kind: true, status: true, files: true },
        },

        files: {
          orderBy: { createdAt: "asc" },
          select: {
            id: true,
            messageId: true,
            name: true,
            mimeType: true,
            kind: true,
            publicId: true,
            resourceType: true,
            format: true,
          },
        },
      },
    });

    if (!chat) return { sent: [], generated: [] };

    const sent = chat.files.map((f) => ({
      messageId: f.messageId,
      name: f.name,
      mimeType: f.mimeType,
      kind: f.kind,
      url: cloudinaryUrl(f.publicId, f.resourceType, f.format),
    }));

    const generated = chat.runs.map((r) => ({
      runId: r.id,
      title: makeTitle(r.prompt),
      kind: r.kind,
      status: r.status,
      // Only the paths. The content is loaded when the file is opened.
      paths: Object.keys((r.files ?? {}) as Record<string, string>),
    }));

    return { sent, generated };
  }),

  // ---------- Header: share ----------
  share: ownerProcedure.input(chatIdInput).mutation(async ({ input, ctx }) => {
    const chat = await prisma.chat.findFirst({
      where: { id: input.chatId, ownerId: ctx.ownerId },
      select: { shareToken: true, _count: { select: { messages: true } } },
    });
    if (!chat) throw new TRPCError({ code: "NOT_FOUND" });
    if (chat._count.messages === 0) {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: "Send a message first, then share the chat.",
      });
    }
    // 16 random bytes = 128 bits: cannot be guessed. Sharing twice returns the same link.
    const token = chat.shareToken ?? randomBytes(16).toString("base64url");
    await prisma.chat.update({
      where: { id: input.chatId },
      data: { shareToken: token, sharedAt: new Date() },
    });
    return { token };
  }),

  unshare: ownerProcedure.input(chatIdInput).mutation(async ({ input, ctx }) => {
    // The old link stops working. Sharing again makes a NEW link.
    const { count } = await prisma.chat.updateMany({
      where: { id: input.chatId, ownerId: ctx.ownerId },
      data: { shareToken: null, sharedAt: null },
    });
    if (count === 0) throw new TRPCError({ code: "NOT_FOUND" });
  }),
});
