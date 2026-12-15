"use client";

import {
  Paperclip,
  X,
  ArrowUp,
  File,
  Square,
  Hammer,
  Search,
  Mic,
  Captions,
  LoaderCircle,
  AudioLines,
} from "lucide-react";
import { usePromptInput } from "@/hooks/usePromptInput";
import { useLiveSandbox } from "@/hooks/useLiveSandbox";
import { useDictation } from "@/hooks/useDictation";
import { useIsNarrow } from "@/hooks/useIsNarrow";
import { getFileKind } from "@/lib/attachments";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
import { MAX_ATTACHMENTS, MAX_ATTACHMENT_MB } from "@/lib/constants";
import { ModelSelect } from "./ModelSelect";
import { CommandMenu } from "./CommandMenu";
import { DictationBar } from "./DictationBar";
import { LivePanel } from "./LivePanel";
import type { LiveVoice } from "@/hooks/useLiveVoice";
import { useVoicePreferences } from "@/hooks/useVoicePreferences";

interface PromptInputProps {
  onSubmit: (value: string, files: File[]) => void;
  live: LiveVoice; // the spoken conversation (kept in ChatContainer)
  chatModelId: ModelId; // model for normal conversation
  codingModelId: ModelId; // model for /build
  onChatModelChange: (id: ModelId) => void;
  onCodingModelChange: (id: ModelId) => void;
  isResponding?: boolean; // true while a reply is being written
  onStop?: () => void;
  placeholder?: string;
  maxFiles?: number;
  maxFileSizeMB?: number;
}

export function PromptInput({
  onSubmit,
  live,
  chatModelId,
  codingModelId,
  onChatModelChange,
  onCodingModelChange,
  isResponding = false,
  onStop,
  placeholder = "Ask anything, or type / for commands",
  maxFiles = MAX_ATTACHMENTS,
  maxFileSizeMB = MAX_ATTACHMENT_MB,
}: PromptInputProps) {
  const { liveSandbox, updateLiveSandbox, liveSandboxError } = useLiveSandbox();

  const {
    value,
    inputValue,
    menuOpen,
    commands,
    activeIndex,
    buildBadge,
    researchBadge,
    attachments,
    error,
    fileProblem,
    isExpanded,
    textareaRef,
    fileInputRef,
    handleChange,
    handleKeyDown,
    handleBlur,
    setActiveIndex,
    activateCommand,
    handleFileButtonClick,
    handleFileChange,
    removeAttachment,
    transcribingId,
    transcribeAttachment,
    handleDrop,
    handleDragOver,
    handleSubmit,
  } = usePromptInput({
    onSubmit,
    chatModelId,
    maxFiles,
    maxFileSizeMB,
    disabled: isResponding,
    liveSandbox,
    onLiveSandboxChange: updateLiveSandbox,
  });

  const { voiceIndicator } = useVoicePreferences();

  // On a phone the text box gets its own full-width row, with the buttons below it.
  // (In one row, the buttons leave only a few letters of room for the text.)
  const isNarrow = useIsNarrow();
  const stacked = isExpanded || isNarrow;

  // The mic button: records, then sends the message
  const dictation = useDictation({ chatModelId, onSend: onSubmit });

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

  // The mic only shows while the box is empty (like in your mockup)
  const showMic =
    dictation.supported &&
    !isResponding &&
    !menuOpen &&
    value.trim() === "" &&
    attachments.length === 0;

  const micButton = showMic ? (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      className="shrink-0 rounded-full"
      onClick={dictation.start}
      aria-label="Dictate"
      title="Dictate"
    >
      <Mic />
    </Button>
  ) : null;

  // The wave button: a spoken conversation. Like the mic, it shows while the box is empty.
  const showWave =
    live.supported && !isResponding && !menuOpen && value.trim() === "" && attachments.length === 0;

  const waveButton = showWave ? (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      className="shrink-0 rounded-full"
      onClick={live.start}
      aria-label="Start a voice conversation"
      title="Start a voice conversation"
    >
      <AudioLines />
    </Button>
  ) : null;

  const canSend = !menuOpen && !fileProblem && (value.trim().length > 0 || attachments.length > 0);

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
      className="disabled:bg-muted disabled:text-muted-foreground shrink-0 rounded-full transition-all duration-200 ease-in-out active:scale-90 disabled:opacity-100"
    >
      <ArrowUp className="size-4.5" strokeWidth={2.5} />
    </Button>
  );

  // While you are writing a "/build ..." message, the button shows the coding model
  const modelSelect = (
    <ModelSelect
      chatValue={chatModelId}
      codingValue={codingModelId}
      onChatChange={onChatModelChange}
      onCodingChange={onCodingModelChange}
      active={buildBadge !== null ? "coding" : "chat"}
    />
  );

  const hiddenFileInput = (
    <input ref={fileInputRef} type="file" multiple hidden onChange={handleFileChange} />
  );

  const textarea = (
    <textarea
      ref={textareaRef}
      value={inputValue}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
      placeholder={menuOpen ? "Type to filter" : placeholder}
      rows={1}
      className="text-foreground placeholder:text-muted-foreground field-sizing-content max-h-48 w-full resize-none bg-transparent px-1.5 py-1.5 text-sm leading-6 outline-none"
    />
  );

  // "/" in front of the filter text while the menu is open
  const slashPrefix = menuOpen ? (
    <span className="text-muted-foreground pl-1.5 text-sm leading-6 select-none">/</span>
  ) : null;

  // Small badges: a "/build" message, and the "Go live" switch being on
  const hasBadges = buildBadge !== null || researchBadge || liveSandbox;
  const badges = hasBadges ? (
    <>
      {buildBadge && (
        <Badge variant="outline" className="bg-background">
          <Hammer />
          {buildBadge}
        </Badge>
      )}
      {researchBadge && (
        <Badge variant="outline" className="bg-background">
          <Search />
          Research
        </Badge>
      )}
      {liveSandbox && (
        <Badge variant="outline" className="bg-background">
          <span className="size-1.5 rounded-full bg-green-500" />
          Live
        </Badge>
      )}
    </>
  ) : null;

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
            {/* Audio files can be turned into text */}
            {getFileKind(att.file.name, att.file.type) === "audio" && (
              <AttachmentAction
                aria-label={`Transcribe ${att.file.name}`}
                title="Transcribe"
                disabled={transcribingId !== null}
                onClick={() => transcribeAttachment(att.id)}
              >
                {transcribingId === att.id ? (
                  <LoaderCircle className="animate-spin" />
                ) : (
                  <Captions />
                )}
              </AttachmentAction>
            )}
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

  const shownError = error ?? dictation.error ?? live.error ?? fileProblem ?? liveSandboxError;

  return (
    <div onDrop={handleDrop} onDragOver={handleDragOver} className="relative w-full">
      {menuOpen && (
        <CommandMenu
          commands={commands}
          activeIndex={activeIndex}
          liveSandbox={liveSandbox}
          onHover={setActiveIndex}
          onSelect={activateCommand}
        />
      )}

      {shownError && <p className="text-destructive mb-1.5 px-1 text-xs">{shownError}</p>}

      {hiddenFileInput}

      {live.status !== "idle" ? (
        // In a live conversation: the moving shape, mute and end
        <LivePanel
          kind={voiceIndicator}
          status={live.status}
          phase={live.phase}
          muted={live.muted}
          getLevel={live.getLevel}
          onToggleMute={live.toggleMute}
          onEnd={live.end}
        />
      ) : dictation.status !== "idle" ? (
        // Recording: the waveform takes the place of the text box
        <DictationBar
          status={dictation.status}
          levels={dictation.levels}
          caption={dictation.caption}
          onCancel={dictation.cancel}
          onSend={dictation.finish}
        />
      ) : !stacked ? (
        // Short message, no attachments: everything on one row, like a
        // normal search bar — attach, text, send, all vertically centered.
        <div className="border-input bg-muted focus-within:ring-ring/50 flex items-center gap-1 rounded-full border p-1.5 shadow-sm focus-within:ring-3">
          {attachButton}
          {badges}
          {slashPrefix}
          {textarea}
          {modelSelect}
          {micButton}
          {waveButton}
          {sendButton}
        </div>
      ) : (
        // There's an attachment, or the text wrapped to a 2nd line:
        // attachments/text each get their own full-width row on top, and
        // the icon row drops to the bottom with blank space beside them.
        <div className="border-input bg-muted focus-within:ring-ring/50 flex flex-col gap-2 rounded-3xl border p-2 shadow-sm focus-within:ring-3">
          {attachmentsBlock}
          {hasBadges && <div className="flex flex-wrap gap-1 px-1">{badges}</div>}
          <div className="flex items-center">
            {slashPrefix}
            {textarea}
          </div>
          <div className="flex items-center justify-between">
            {attachButton}
            <div className="flex items-center gap-1">
              {modelSelect}
              {micButton}
              {waveButton}
              {sendButton}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
