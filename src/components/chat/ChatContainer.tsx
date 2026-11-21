"use client";

import { PromptInput } from "./PromptInput";
import { MessageList } from "./MessageList";
import { useChat } from "@/hooks/useChat";

export function ChatContainer() {
  const { messages, isResponding, sendMessage } = useChat();
  const hasMessages = messages.length > 0;

  // New chat, nothing sent yet: center the input in the middle of the screen.
  if (!hasMessages) {
    return (
      <div className="flex min-h-full w-full flex-1 flex-col items-center justify-center px-4">
        <div className="w-full max-w-3xl">
          <p className="mb-4 text-center text-lg font-medium text-foreground">
            What can I help with?
          </p>
          <PromptInput onSubmit={sendMessage} />
        </div>
      </div>
    );
  }

  // Once a message has been sent: history fills the top, input sits
  // pinned near the bottom instead of centered.
  return (
    <div className="flex min-h-full w-full flex-col">
      <MessageList messages={messages} isResponding={isResponding} />
      <div className="mx-auto w-full max-w-3xl px-4 pb-4">
        <PromptInput onSubmit={sendMessage} />
      </div>
    </div>
  );
}
