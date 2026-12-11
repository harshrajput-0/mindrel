import {
  Attachment,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentContent,
  AttachmentTitle,
} from "@/components/ui/attachment";
import { File, Globe, Link2 } from "lucide-react";
import type { ChatMessage } from "@/lib/types";
import { MODELS } from "@/lib/data/models";
import { ArtifactCard } from "./ArtifactCard";
import { LiveQuestion } from "./LiveQuestion";
import { MarkdownMessage } from "./MarkdownMessage";
import { ThinkingBlock } from "./ThinkingBlock";
import { SourcesList } from "./SourcesList";
import { BuildActivity } from "./BuildActivity";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface MessageBubbleProps {
  message: ChatMessage;
  openId?: string | null;
  onOpenArtifact?: (messageId: string) => void;
  onRetry?: (messageId: string) => void;
  onRunLive?: (messageId: string) => void;
  onDismissLiveQuestion?: (messageId: string) => void;
}

export function MessageBubble({
  message,
  openId,
  onOpenArtifact,
  onRetry,
  onRunLive,
  onDismissLiveQuestion,
}: MessageBubbleProps) {
  const isUser = message.role === "user";

  const attachmentsBlock = message.attachments && message.attachments.length > 0 && (
    <AttachmentGroup>
      {message.attachments.map((att) => (
        <Attachment key={att.id} size="sm">
          <AttachmentMedia variant={att.previewUrl ? "image" : "icon"}>
            {att.previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={att.previewUrl} alt={att.name} />
            ) : (
              <File />
            )}
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>{att.name}</AttachmentTitle>
          </AttachmentContent>
        </Attachment>
      ))}
    </AttachmentGroup>
  );

  // Assistant messages: plain text, full width, no avatar or bubble —
  // matches a typical AI-response layout (e.g. this chat interface).
  if (!isUser) {
    const isWorking = message.status === "working";
    const isBuild = message.kind === "build";
    // Waiting for the first word of the answer
    const isThinking = isWorking && !isBuild && !message.content;
    const isStreaming = isWorking && !isBuild && !!message.content;
    // If we searched the web and the model sent no thoughts, the search row replaces "Thinking..."
    const searchReplacesThinking = !!message.searchQuery && !message.thought;
    const showThoughts = !isBuild && !searchReplacesThinking && (isThinking || !!message.thought);

    return (
      <div className="flex w-full flex-col gap-3">
        {attachmentsBlock}

        {/* Chat: "Thinking..." and the model's thoughts */}
        {showThoughts && (
          <ThinkingBlock
            thought={message.thought}
            seconds={message.thoughtSeconds}
            isThinking={isThinking}
          />
        )}

        {/* Web search: what we are searching for */}
        {message.searchQuery && (
          <div className="text-muted-foreground flex items-center gap-2 text-[13px]">
            {message.searchKind === "read" ? (
              <Link2 className={cn("size-3.5 shrink-0", isThinking && "animate-pulse")} />
            ) : (
              <Globe className={cn("size-3.5 shrink-0", isThinking && "animate-pulse")} />
            )}
            <span className="truncate">
              {message.searchKind === "read"
                ? `${message.sources ? "Read" : "Reading"} ${message.searchQuery}`
                : `${message.sources ? "Searched the web for" : "Searching the web for"} “${message.searchQuery}”`}
            </span>
          </div>
        )}

        {/* Build: the list of steps */}
        {isBuild && (
          <BuildActivity
            steps={message.steps ?? []}
            status={message.status ?? "working"}
            seconds={message.buildSeconds}
            stopped={message.stopped}
          />
        )}

        {message.content &&
          (message.status === "error" ? (
            <div
              className={cn(
                "text-sm leading-relaxed whitespace-pre-wrap",
                message.stopped ? "text-muted-foreground" : "text-destructive",
              )}
            >
              {message.content}
            </div>
          ) : (
            <MarkdownMessage text={message.content} streaming={isStreaming} />
          ))}

        {/* Web search: the pages the answer is based on */}
        {message.sources && message.sources.length > 0 && message.status !== "working" && (
          <SourcesList sources={message.sources} />
        )}

        {message.status === "error" && (
          <div>
            <Button variant="outline" size="sm" onClick={() => onRetry?.(message.id)}>
              Try again
            </Button>
          </div>
        )}

        {message.artifact && (
          <ArtifactCard
            artifact={message.artifact}
            isActive={openId === message.id}
            onClick={() => onOpenArtifact?.(message.id)}
          />
        )}

        {/* After a files-only build: ask if the person wants to see it running live.
            Hidden once it is going live / live, or after "Not now". Only for runs you own. */}
        {message.artifact &&
          (message.artifact.kind === "next" || message.artifact.kind === "react") &&
          message.artifact.canManage &&
          message.artifact.liveStatus === "idle" &&
          !message.liveQuestionHidden && (
            <LiveQuestion
              kind={message.artifact.kind}
              onRun={() => onRunLive?.(message.id)}
              onDismiss={() => onDismissLiveQuestion?.(message.id)}
            />
          )}

        {message.modelId && message.status !== "working" && (
          <span className="text-muted-foreground text-xs">
            {MODELS[message.modelId].label}
            {message.stopped && " · stopped"}
          </span>
        )}
      </div>
    );
  }

  // User messages: right-aligned bubble, no avatar. The bubble uses a
  // subtle muted background (barely lighter/darker than the page) instead
  // of a bold primary color, so it reads as "a message" rather than a button.
  return (
    <div className="flex w-full justify-end">
      <div className="flex max-w-[75%] flex-col items-end gap-2">
        {attachmentsBlock}
        {message.content && (
          <div className="bg-muted text-foreground rounded-2xl px-3.5 py-2 text-sm whitespace-pre-wrap">
            {message.content}
          </div>
        )}
      </div>
    </div>
  );
}
