import { useState } from "react";
import type { ChatMessage, ChatAttachment } from "@/lib/types";
import { useTRPC } from "@/trpc/client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { DEFAULT_MODEL_ID, ModelId } from "@/lib/data/models";

const POLL_EVERY_MS = 3000; // ask "is it done?" every 3 seconds
const GIVE_UP_AFTER_MS = 10 * 60 * 1000; // stop waiting after 10 minutes
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));


function filesToAttachments(files: File[]): ChatAttachment[] {
  return files.map((file) => ({
    id: `${file.name}-${file.size}-${Date.now()}-${Math.random()}`,
    name: file.name,
    type: file.type,
    previewUrl: file.type.startsWith("image/")
      ? URL.createObjectURL(file)
      : undefined,
  }));
}

export function useChat() {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const sendRun = useMutation(trpc.chat.send.mutationOptions());

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [modelId, setModelId] = useState<ModelId>(DEFAULT_MODEL_ID);

  // For artifact
  const [openId, setOpenId] = useState<string | null>(null);

  const isResponding = messages.find((m) => m.status === "working");
  const openArtifact = messages.find((m) => m.id === openId)?.artifact ?? null;

  const updateMessage = (id: string, changes: Partial<ChatMessage>) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, ...changes } : m)),
    );
  };

  const sendMessage = async (text: string, files: File[] = []) => {
    const userMessage: ChatMessage = {
      id: `${Date.now()}-${Math.random()}`,
      role: "user",
      content: text,
      attachments: filesToAttachments(files),
      createdAt: Date.now(),
    };

    // Empty assistant message
    const replyId = `${Date.now()}-${Math.random()}`;
    const reply: ChatMessage = {
      id: replyId,
      role: "assistant",
      content: "",
      status: "working",
      modelId,
      createdAt: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage, reply]);

    try {
      // Send the whole conversation so the model remembers earlier messages
      const history = [...messages, userMessage]
        .filter((m) => m.content && m.status !== "working" && m.status !== "error")
        .map((m) => ({ role: m.role, content: m.content }));

      // 1. The server decides: plain chat reply, or start the agent
      const result = await sendRun.mutateAsync({
        messages: history,
        modelId,
        hasApp: messages.some((m) => m.artifact),
      });

      // Plain chat: the answer is already here
      if (result.type === "chat") {
        updateMessage(replyId, { status: "done", kind: "chat", content: result.reply });
        return;
      }

      // Build: the agent runs in the background, so we keep checking
      const runId = result.runId;
      updateMessage(replyId, { kind: "build" });

      // 2. Keep checking
      const startedAt = Date.now();

      while (Date.now() - startedAt < GIVE_UP_AFTER_MS) {
        await sleep(POLL_EVERY_MS);

        const run = await queryClient.fetchQuery(
          trpc.chat.getRun.queryOptions({ runId }, { staleTime: 0 }),
        );

        if (run.status === "done") {
          updateMessage(replyId, {
            status: "done",
            content: run.summary || "Your app is ready",
            artifact: {
              runId,
              title: text.length > 40 ? `${text.slice(0, 40)}...` : text,
              url: run.url ?? "",
              files: run.files,
            },
          });

          setOpenId(replyId);
          return;
        }

        if (run.status === "error") {
          updateMessage(replyId, {
            status: "error",
            content: run.error || "The agent run into error",
          });
          return;
        }
      }

      updateMessage(replyId, {
        status: "error",
        content: "This is taking too long. Please try again.",
      });
    } catch (err) {
      updateMessage(replyId, {
        status: "error",
        content: err instanceof Error ? err.message : "Something went wrong.",
      });
    }
  };

  return {
    messages,
    isResponding,
    sendMessage,
    modelId,
    setModelId,
    openId,
    openArtifact,
    setOpenId,
  };
}
