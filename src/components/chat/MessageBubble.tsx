import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Attachment,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentContent,
  AttachmentTitle,
} from "@/components/ui/attachment";
import { File } from "lucide-react";
import type { ChatMessage } from "@/lib/types";

export function MessageBubble({ message }: { message: ChatMessage }) {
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
      <div className="flex w-full flex-col gap-2">
        {attachmentsBlock}
        {message.content && (
          <div className="text-sm leading-relaxed whitespace-pre-wrap text-foreground">
            {message.content}
          </div>
        )}
      </div>
    );
  }

  // User messages: right-aligned bubble with an avatar.
  return (
    <div className="flex flex-row-reverse gap-3">
      <Avatar size="sm" className="mt-0.5">
        <AvatarFallback>U</AvatarFallback>
      </Avatar>

      <div className="flex max-w-[75%] flex-col items-end gap-2">
        {attachmentsBlock}
        {message.content && (
          <div className="rounded-2xl bg-primary px-3.5 py-2 text-sm whitespace-pre-wrap text-primary-foreground">
            {message.content}
          </div>
        )}
      </div>
    </div>
  );
}
