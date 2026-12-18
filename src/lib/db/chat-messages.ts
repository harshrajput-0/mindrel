import "server-only";
import { prisma } from "./prisma";
import { isProjectKind } from "@/lib/project";
import type { ChatMessage, ChatArtifact } from "@/lib/types";

export async function loadChatMessages(
  chatId: string,
  opts: { isOwner: boolean },
): Promise<ChatMessage[]> {
  const rows = await prisma.message.findMany({ where: { chatId }, orderBy: { createdAt: "asc" } });
  const runIds = rows.flatMap((r) => (r.runId ? [r.runId] : []));
  const runs = await prisma.run.findMany({ where: { id: { in: runIds } } });
  const runById = new Map(runs.map((r) => [r.id, r]));

  return rows.map((row): ChatMessage => {
    const extra = (row.data ?? {}) as Record<string, unknown>;
    const message: ChatMessage = {
      ...(extra as Partial<ChatMessage>),
      id: row.id,
      role: row.role as "user" | "assistant",
      content: row.content,
      createdAt: row.createdAt.getTime(),
    };

    if (row.role === "user") {
      // The share page must never expose Google file addresses or file text
      message.attachments = ((extra.attachments ?? []) as Array<Record<string, string>>).map(
        (a, i) => ({
          id: `${row.id}-${i}`,
          name: a.name,
          type: a.mimeType,
          kind: a.kind as never,
          uploadStatus: "ready" as const,
          uploadedAt: a.uploadedAt as unknown as number,
          ...(opts.isOwner ? { fileUri: a.fileUri, text: a.text } : {}),
        }),
      );
      return message;
    }

    // Assistant message
    if (!opts.isOwner) message.thought = undefined; // do not share the model's thinking
    message.status = "done";

    const run = row.runId ? runById.get(row.runId) : undefined;
    if (!run) return message;

    const kind = isProjectKind(run.kind) ? run.kind : ("next" as const);
    const files = (run.files ?? {}) as Record<string, string>;
    const status = run.status as "running" | "done" | "error" | "incomplete";

    message.kind = "build";
    message.runId = run.id;
    message.projectKind = kind;
    message.status = status === "running" ? "working" : status;
    message.content = run.summary || run.error || (status === "running" ? "" : row.content);
    message.buildSeconds = run.finishedAt
      ? Math.round((run.finishedAt.getTime() - run.createdAt.getTime()) / 1000)
      : undefined;

    if (status === "done" || status === "incomplete") {
      const artifact: ChatArtifact = {
        runId: run.id,
        kind,
        title: String(extra.title ?? "App"),
        files,
        // On the share page nothing is live, nothing can be zipped or continued
        liveStatus: opts.isOwner ? (run.liveStatus as ChatArtifact["liveStatus"]) : "idle",
        liveUrl: opts.isOwner ? run.liveUrl : null,
        liveError: null,
        liveSteps: [],
        canManage: opts.isOwner,
        incomplete: status === "incomplete",
        canContinue: false,
        progress: null,
      };
      message.artifact = artifact;
    }
    return message;
  });
}
