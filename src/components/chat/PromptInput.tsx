"use client";

import { Paperclip, X, Send, File } from "lucide-react";
import { usePromptInput } from "@/hooks/usePromptInput";
import { Button } from "@/components/ui/button";
import {
  Attachment,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentContent,
  AttachmentTitle,
  AttachmentActions,
  AttachmentAction,
} from "@/components/ui/attachment";

interface PromptInputProps {
  onSubmit: (value: string, files: File[]) => void;
  placeholder?: string;
  maxFiles?: number;
  maxFileSizeMB?: number;
}

export function PromptInput({
  onSubmit,
  placeholder = "Type your message...",
  maxFiles = 5,
  maxFileSizeMB = 10,
}: PromptInputProps) {
  const {
    value,
    attachments,
    error,
    isExpanded,
    textareaRef,
    fileInputRef,
    handleChange,
    handleKeyDown,
    handleFileButtonClick,
    handleFileChange,
    removeAttachment,
    handleDrop,
    handleDragOver,
    handleSubmit,
  } = usePromptInput({ onSubmit, maxFiles, maxFileSizeMB });

  const attachButton = (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      className="shrink-0 rounded-full"
      onClick={handleFileButtonClick}
      aria-label="Attach files"
    >
      <Paperclip />
    </Button>
  );

  const sendButton = (
    <Button
      type="button"
      size="icon-sm"
      className="shrink-0 rounded-full"
      onClick={handleSubmit}
      disabled={!value.trim() && attachments.length === 0}
      aria-label="Send message"
    >
      <Send />
    </Button>
  );

  const hiddenFileInput = (
    <input
      ref={fileInputRef}
      type="file"
      multiple
      hidden
      onChange={handleFileChange}
    />
  );

  const textarea = (
    <textarea
      ref={textareaRef}
      value={value}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      placeholder={placeholder}
      rows={1}
      className="field-sizing-content max-h-48 w-full resize-none bg-transparent px-1.5 py-1.5 text-sm leading-6 text-foreground outline-none placeholder:text-muted-foreground"
    />
  );

  const attachmentsBlock = attachments.length > 0 && (
    <AttachmentGroup>
      {attachments.map((att) => (
        <Attachment key={att.id} size="sm">
          <AttachmentMedia variant={att.previewUrl ? "image" : "icon"}>
            {att.previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={att.previewUrl} alt={att.file.name} />
            ) : (
              <File />
            )}
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>{att.file.name}</AttachmentTitle>
          </AttachmentContent>
          <AttachmentActions>
            <AttachmentAction
              aria-label={`Remove ${att.file.name}`}
              onClick={() => removeAttachment(att.id)}
            >
              <X />
            </AttachmentAction>
          </AttachmentActions>
        </Attachment>
      ))}
    </AttachmentGroup>
  );

  return (
    <div onDrop={handleDrop} onDragOver={handleDragOver} className="w-full">
      {error && <p className="mb-1.5 px-1 text-xs text-destructive">{error}</p>}

      {hiddenFileInput}

      {!isExpanded ? (
        // Short message, no attachments: everything on one row, like a
        // normal search bar — attach, text, send, all vertically centered.
        <div className="flex items-center gap-1 rounded-full border border-input bg-background p-1.5 shadow-sm focus-within:ring-3 focus-within:ring-ring/50">
          {attachButton}
          {textarea}
          {sendButton}
        </div>
      ) : (
        // There's an attachment, or the text wrapped to a 2nd line:
        // attachments/text each get their own full-width row on top, and
        // the icon row drops to the bottom with blank space beside them.
        <div className="flex flex-col gap-2 rounded-3xl border border-input bg-background p-2 shadow-sm focus-within:ring-3 focus-within:ring-ring/50">
          {attachmentsBlock}
          {textarea}
          <div className="flex items-center justify-between">
            {attachButton}
            {sendButton}
          </div>
        </div>
      )}
    </div>
  );
}
