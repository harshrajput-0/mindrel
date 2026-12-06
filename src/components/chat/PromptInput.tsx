"use client";

import { Paperclip, X, ArrowUp, File, Square } from "lucide-react";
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
import { ModelId } from "@/lib/data/models";
import { ModelSelect } from "./ModelSelect";

interface PromptInputProps {
  onSubmit: (value: string, files: File[]) => void;
  modelId: ModelId;
  onModelChange: (id: ModelId) => void;
  isResponding?: boolean; // true while a reply is being written
  onStop?: () => void;
  placeholder?: string;
  maxFiles?: number;
  maxFileSizeMB?: number;
}

export function PromptInput({
  onSubmit,
  modelId,
  onModelChange,
  isResponding = false,
  onStop,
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
  } = usePromptInput({
    onSubmit,
    maxFiles,
    maxFileSizeMB,
    disabled: isResponding,
  });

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

  const canSend = value.trim().length > 0 || attachments.length > 0;

  // While a reply is being written, the send button becomes a stop button
  const sendButton = isResponding ? (
    <Button
      type="button"
      size="icon"
      onClick={onStop}
      aria-label="Stop"
      className="shrink-0 rounded-full active:scale-90"
    >
      <Square className="size-3.5 fill-current" />
    </Button>
  ) : (
    <Button
      type="button"
      size="icon"
      onClick={handleSubmit}
      disabled={!canSend}
      aria-label="Send message"
      className="shrink-0 rounded-full transition-all duration-200 ease-in-out disabled:opacity-100 disabled:bg-muted disabled:text-muted-foreground active:scale-90"
    >
      <ArrowUp className="size-4.5" strokeWidth={2.5} />
    </Button>
  );

  const modelSelect = <ModelSelect value={modelId} onChange={onModelChange} />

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
        <div className="flex items-center gap-1 rounded-full border border-input bg-muted p-1.5 shadow-sm focus-within:ring-3 focus-within:ring-ring/50">
          {attachButton}
          {textarea}
          {modelSelect}
          {sendButton}
        </div>
      ) : (
        // There's an attachment, or the text wrapped to a 2nd line:
        // attachments/text each get their own full-width row on top, and
        // the icon row drops to the bottom with blank space beside them.
        <div className="flex flex-col gap-2 rounded-3xl border border-input bg-muted p-2 shadow-sm focus-within:ring-3 focus-within:ring-ring/50">
          {attachmentsBlock}
          {textarea}
          <div className="flex items-center justify-between">
            {attachButton}
            <div className="flex items-center gap-1">
              {modelSelect}
              {sendButton}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
