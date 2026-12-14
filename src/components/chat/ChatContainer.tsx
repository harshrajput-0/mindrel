"use client";

import { PromptInput } from "./PromptInput";
import { MessageList } from "./MessageList";
import { useChat } from "@/hooks/useChat";
import { useLiveVoice } from "@/hooks/useLiveVoice";
import { MODELS } from "@/lib/data/models";
import { ArtifactPanel } from "./ArtifactPanel";

export function ChatContainer() {
  const {
    messages,
    isResponding,
    sendMessage,
    startVoiceMessage,
    appendVoiceText,
    stop,
    retry,
    chatModelId,
    setChatModelId,
    codingModelId,
    setCodingModelId,
    openId,
    openArtifact,
    setOpenId,
    runLive,
    dismissLiveQuestion,
    continueBuild,
    findSimilar,
  } = useChat();
  const hasMessages = messages.length > 0;

  // The live conversation is kept here, not in the input: the input is drawn again
  // when the first message appears, and that would hang up the call.
  const live = useLiveVoice({ messages, startVoiceMessage, appendVoiceText });

  const input = (
    <PromptInput
      onSubmit={sendMessage}
      chatModelId={chatModelId}
      codingModelId={codingModelId}
      onChatModelChange={setChatModelId}
      onCodingModelChange={setCodingModelId}
      isResponding={isResponding}
      onStop={stop}
      live={live}
    />
  );

  // New chat, nothing sent yet: center the input in the middle of the screen.
  if (!hasMessages) {
    return (
      <div className="flex min-h-full w-full flex-1 flex-col items-center justify-center px-4">
        <div className="w-full max-w-3xl">
          <p className="text-foreground mb-4 text-center text-lg font-medium">
            What can I help with?
          </p>
          {input}
        </div>
      </div>
    );
  }

  // Once a message has been sent: history scrolls on top, the input stays
  // pinned to the bottom of the chat column and centered on the x-axis.
  // The padding is on the outer wrapper and the centering on the inner one,
  // so it stays centered in the chat column whether the artifact panel is
  // open (half width) or closed (full width).
  return (
    <div className="flex h-full min-h-0 w-full">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <MessageList
          messages={messages}
          openId={openId}
          onOpenArtifact={setOpenId}
          onRetry={retry}
          onRunLive={runLive}
          onDismissLiveQuestion={dismissLiveQuestion}
          onContinue={continueBuild}
          continueModelLabel={MODELS[codingModelId].label}
          onFindSimilar={findSimilar}
        />
        <div className="bg-background shrink-0 px-4 pt-2 pb-4">
          <div className="mx-auto w-full max-w-3xl">{input}</div>
        </div>
      </div>

      {openArtifact && (
        <ArtifactPanel
          key={openArtifact.runId}
          artifact={openArtifact}
          onClose={() => setOpenId(null)}
          onRunLive={() => openId && runLive(openId)}
          onContinue={() => openId && continueBuild(openId)}
        />
      )}
    </div>
  );
}
