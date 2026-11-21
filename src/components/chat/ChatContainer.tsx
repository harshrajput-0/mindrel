"use client";

import { PromptInput } from "./PromptInput";
import { MessageList } from "./MessageList";
import { useChat } from "@/hooks/useChat";

export function ChatContainer() {
  const { messages, isResponding, sendMessage } = useChat();

  return (
    <div className="flex min-h-full w-full flex-col">
      <MessageList messages={messages} isResponding={isResponding} />

      <div className="mx-auto w-full max-w-3xl px-4 pb-4">
        <PromptInput onSubmit={sendMessage} />
      </div>
    </div>
  );
}
