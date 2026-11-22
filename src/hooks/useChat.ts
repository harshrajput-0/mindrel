import { useState } from "react";
import type { ChatMessage, ChatAttachment } from "@/lib/types";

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
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isResponding, setIsResponding] = useState(false);

  const sendMessage = (text: string, files: File[] = []) => {
    const userMessage: ChatMessage = {
      id: `${Date.now()}-${Math.random()}`,
      role: "user",
      content: text,
      attachments: filesToAttachments(files),
      createdAt: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);

    // Placeholder assistant reply — swap this out for a real API call later,
    // e.g. POST the message + files to your backend and stream the response.
    setIsResponding(true);
    setTimeout(() => {
      const reply: ChatMessage = {
        id: `${Date.now()}-${Math.random()}`,
        role: "assistant",
        content: "This is a placeholder reply. Connect this up to your API in useChat.ts.",
        createdAt: Date.now(),
      };
      setMessages((prev) => [...prev, reply]);
      setIsResponding(false);
    }, 600);
  };

  return { messages, isResponding, sendMessage };
}
