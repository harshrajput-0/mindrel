import "server-only";
import { prisma } from "./prisma";
import { makeTitle } from "@/lib/chat";
import type { Prisma } from "@/generated/prisma/client";

interface SavedAttachment {
  name: string;
  mimeType: string;
  kind: string;
  fileUri?: string;
  fileId?: string;
  text?: string;
  uploadedAt: number; // Google deletes uploaded files after 48 hours (see Pitfalls)
}

export async function saveExchange(args: {
  chatId: string;
  ownerId: string;
  userText: string;
  attachments: SavedAttachment[];
  assistant: { content: string; runId?: string; data: Prisma.InputJsonObject };
}) {
  const now = new Date();

  const [, userMessage] = await prisma.$transaction([
    // Create the chat on its first exchange. Later ones only move it to the top.
    prisma.chat.upsert({
      where: { id: args.chatId },
      create: {
        id: args.chatId,
        ownerId: args.ownerId,
        title: makeTitle(args.userText),
        lastMessageAt: now,
      },
      update: { lastMessageAt: now },
    }),
    prisma.message.create({
      data: {
        chatId: args.chatId,
        role: "user",
        content: args.userText,
        data: { attachments: args.attachments } as unknown as Prisma.InputJsonObject,
        createdAt: now,
      },
    }),
    prisma.message.create({
      data: {
        chatId: args.chatId,
        role: "assistant",
        content: args.assistant.content,
        runId: args.assistant.runId,
        data: args.assistant.data,
        createdAt: new Date(now.getTime() + 1), // always after the user message
      },
    }),
  ]);

  const fileIds = args.attachments.map((a) => a.fileId).filter((id): id is string => Boolean(id));
  if (fileIds.length > 0) {
    await prisma.chatFile.updateMany({
      where: { id: { in: fileIds }, ownerId: args.ownerId },
      data: { chatId: args.chatId, messageId: userMessage.id },
    });
  }

  // A build belongs to this chat (used by the Files list and by delete)
  if (args.assistant.runId) {
    await prisma.run.updateMany({
      where: { id: args.assistant.runId, ownerId: args.ownerId },
      data: { chatId: args.chatId },
    });
  }
}
