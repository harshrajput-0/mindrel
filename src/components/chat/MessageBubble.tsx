import {
  Attachment,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentContent,
  AttachmentTitle,
} from "@/components/ui/attachment";
import { File } from "lucide-react";
import type { ChatMessage } from "@/lib/types";
import { MODELS } from "@/lib/data/models";
import { ArtifactCard } from "./ArtifactCard";
import { MarkdownMessage } from "./MarkdownMessage";

interface MessageBubbleProps {
  message: ChatMessage;
  openId?: string | null;
  onOpenArtifact?: (messageId: string) => void;
}

export function MessageBubble({ message, openId, onOpenArtifact }: MessageBubbleProps) {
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
    return (
      <div className="flex w-full flex-col gap-3">
        {attachmentsBlock}

        {message.status === "working" && (
          <p className="animate-pulse text-sm text-muted-foreground">
            {message.kind === "build"
              ? "Building your app... this can take a few minutes."
              : "Thinking..."}
          </p>
        )}

        {message.content &&
          (message.status === "error" ? (
            <div className="text-sm leading-relaxed whitespace-pre-wrap text-destructive">
              {message.content}
            </div>
          ) : (
            <MarkdownMessage text={message.content} />
          )
          )}

        {message.artifact && (
          <ArtifactCard
            artifact={message.artifact}
            isActive={openId === message.id}
            onClick={() => onOpenArtifact?.(message.id)}
          />
        )}

        {message.modelId && message.status !== "working" && (
          <span className="text-xs text-muted-foreground">
            {MODELS[message.modelId].label}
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
          <div className="rounded-2xl bg-muted px-3.5 py-2 text-sm whitespace-pre-wrap text-foreground">
            {message.content}
          </div>
        )}
      </div>
    </div>
  );
}