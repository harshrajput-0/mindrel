"use client";

import { PromptInput } from "./PromptInput";
import { MessageList } from "./MessageList";
import { useChat } from "@/hooks/useChat";
import { ArtifactPanel } from "./ArtifactPanel";

export function ChatContainer() {
  const { messages, isResponding, sendMessage, stop, retry, modelId, setModelId, openId, openArtifact, setOpenId } = useChat();
  const hasMessages = messages.length > 0;

  const input = (
    <PromptInput
    onSubmit={sendMessage}
    modelId={modelId}
    onModelChange={setModelId}
    isResponding={isResponding}
    onStop={stop}
    />
  )

  // New chat, nothing sent yet: center the input in the middle of the screen.
  if (!hasMessages) {
    return (
      <div className="flex min-h-full w-full flex-1 flex-col items-center justify-center px-4">
        <div className="w-full max-w-3xl">
          <p className="mb-4 text-center text-lg font-medium text-foreground">
            What can I help with?
          </p>
          {input}
        </div>
      </div>
    );
  }

  // Once a message has been sent: history fills the top, input sits
  // pinned near the bottom instead of centered.
  return (
    <div className="flex h-full w-full">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <MessageList
          messages={messages}
          openId={openId}
          onOpenArtifact={setOpenId}
          onRetry={retry}
        />
        <div className="mx-auto w-full max-w-3xl shrink-0 px-4 pb-4">{input}</div>
      </div>

      {openArtifact && (
        <ArtifactPanel
          key={openArtifact.runId}
          artifact={openArtifact}
          onClose={() => setOpenId(null)}
        />
      )}
    </div>
  );
}
