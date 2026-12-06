"use client";

import { useEffect, useRef } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageBubble } from "./MessageBubble";
import type { ChatMessage } from "@/lib/types";

interface MessageListProps {
  messages: ChatMessage[];
  isResponding?: boolean;
  openId?: string | null;
  onOpenArtifact?: (messageId: string) => void;
  onRetry?: (messageId: string) => void;
}

export function MessageList({ messages, isResponding, openId, onOpenArtifact, onRetry }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  // Keep the view scrolled to the latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: isResponding ? "auto" : "smooth" });
  }, [messages, isResponding]);

  return (
    <ScrollArea className="min-h-0 flex-1">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6">
        {messages.map((message) => (
          <MessageBubble
            key={message.id}
            message={message}
            openId={openId}
            onOpenArtifact={onOpenArtifact}
            onRetry={onRetry}
          />
        ))}

        <div ref={bottomRef} />
      </div>
    </ScrollArea>
  );
}
