"use client";

import { PromptInput } from "./PromptInput";
import { MessageList } from "./MessageList";
import { AppHeader } from "./AppHeader";
import { useChat } from "@/hooks/useChat";
import { useLiveVoice } from "@/hooks/useLiveVoice";
import { MODELS } from "@/lib/models";
import { ArtifactPanel } from "./ArtifactPanel";
import type { ChatMessage } from "@/lib/types";

interface ChatContainerProps {
  chatId: string;
  initialMessages: ChatMessage[];
}

export function ChatContainer({ chatId, initialMessages }: ChatContainerProps) {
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
    openFile,
    openArtifact,
    setOpenFile,
    setOpenId,
    openRunFile,
    runLive,
    dismissLiveQuestion,
    continueBuild,
    findSimilar,
  } = useChat({ chatId, initialMessages });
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

  const header = <AppHeader chatId={chatId} onOpenFile={openRunFile} />;

  // New chat, nothing sent yet: center the input in the middle of the screen.
  if (!hasMessages) {
    return (
      <div className="flex h-full min-h-0 w-full flex-col">
        {header}
        <div className="flex min-h-0 w-full flex-1 flex-col items-center justify-center px-4">
          <div className="w-full max-w-3xl">
            <p className="text-foreground mb-4 text-center text-lg font-medium">
              What can I help with?
            </p>
            {input}
          </div>
        </div>
      </div>
    );
  }

  // Once a message has been sent: history scrolls on top, the input stays
  // pinned to the bottom of the chat column and centered on the x-axis.
  return (
    <div className="flex h-full min-h-0 w-full flex-col">
      {header}
      <div className="flex min-h-0 w-full flex-1">
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          <MessageList
            messages={messages}
            openId={openId}
            onOpenArtifact={(id) => {
              setOpenFile(null); // a card click opens the app, not a file picked from the Files list
              setOpenId(id);
            }}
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
            // A new key when the file changes, so the panel opens on that file
            key={`${openArtifact.runId}:${openFile ?? ""}`}
            artifact={openArtifact}
            initialFile={openFile ?? undefined}
            onClose={() => {
              setOpenId(null);
              setOpenFile(null);
            }}
            onRunLive={() => openId && runLive(openId)}
            onContinue={() => openId && continueBuild(openId)}
          />
        )}
      </div>
    </div>
  );
}
