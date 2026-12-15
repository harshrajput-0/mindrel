import {
  Attachment,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentContent,
  AttachmentTitle,
} from "@/components/ui/attachment";
import { Download, File, Globe, Link2, Play } from "lucide-react";
import type { ChatMessage } from "@/lib/types";
import { MODELS } from "@/lib/data/models";
import { ArtifactCard } from "./ArtifactCard";
import { LiveQuestion } from "./LiveQuestion";
import { MarkdownMessage } from "./MarkdownMessage";
import { SpeakButton } from "./SpeakButton";
import { VoiceMessagePlayer } from "./VoiceMessagePlayer";
import { isVoiceMessage } from "@/lib/attachments";
import { ThinkingBlock } from "./ThinkingBlock";
import { SourcesList } from "./SourcesList";
import { ResearchResults } from "./ResearchResults";
import { BuildActivity } from "./BuildActivity";
import { PlanCard, type GoLiveStage } from "./PlanCard";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Where the last stage ("go live") is. It needs every file, so it stays locked until the build is finished.
// Websites and Express backends never go live, so they have no such stage.
function goLiveStage(message: ChatMessage): GoLiveStage | undefined {
  const kind = message.artifact?.kind ?? message.projectKind;
  if (kind !== "next" && kind !== "react") return undefined;

  const artifact = message.artifact;
  if (message.status !== "done" || !artifact) return "locked";
  if (artifact.liveStatus === "running") return "running";
  if (artifact.liveStatus === "done") return "live";
  return "ready";
}

interface MessageBubbleProps {
  message: ChatMessage;
  openId?: string | null;
  onOpenArtifact?: (messageId: string) => void;
  onRetry?: (messageId: string) => void;
  onRunLive?: (messageId: string) => void;
  onDismissLiveQuestion?: (messageId: string) => void;
  onContinue?: (messageId: string) => void;
  continueModelLabel?: string; // the coding model that "Continue building" will use
  onFindSimilar?: (url: string) => void;
}

export function MessageBubble({
  message,
  openId,
  onOpenArtifact,
  onRetry,
  onRunLive,
  onDismissLiveQuestion,
  onContinue,
  continueModelLabel,
  onFindSimilar,
}: MessageBubbleProps) {
  const isUser = message.role === "user";

  // A voice message from the mic button is shown as a player. Everything else is a file chip.
  const isVoice = (att: NonNullable<ChatMessage["attachments"]>[number]) =>
    !!att.audioUrl && isVoiceMessage(att.name);
  const voiceMessages = (message.attachments ?? []).filter(isVoice);
  const fileAttachments = (message.attachments ?? []).filter((att) => !isVoice(att));

  const voiceBlock = voiceMessages.map((att) => (
    <VoiceMessagePlayer key={att.id} src={att.audioUrl!} status={att.uploadStatus} />
  ));

  const attachmentsBlock = fileAttachments.length > 0 && (
    <AttachmentGroup>
      {fileAttachments.map((att) => (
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
            <AttachmentTitle>
              {att.name}
              {att.uploadStatus === "uploading" && " · uploading…"}
              {att.uploadStatus === "error" && " · not uploaded"}
            </AttachmentTitle>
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
    const isResearch = message.kind === "research";
    // Waiting for the first word of the answer
    const isThinking = isWorking && !isBuild && !isResearch && !message.content;
    const isStreaming = isWorking && !isBuild && !!message.content;
    // If we searched the web and the model sent no thoughts, the search row replaces "Thinking..."
    const searchReplacesThinking = !!message.searchQuery && !message.thought;
    const showThoughts =
      !isBuild && !isResearch && !searchReplacesThinking && (isThinking || !!message.thought);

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

        {/* /research: Exa results as an inline feed (no AI) */}
        {isResearch && isWorking && (
          <div className="text-muted-foreground flex items-center gap-2 text-[13px]">
            <Globe className="size-3.5 shrink-0 animate-pulse" />
            <span>Searching Exa…</span>
          </div>
        )}
        {message.research && (
          <ResearchResults data={message.research} onFindSimilar={onFindSimilar} />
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

        {/* Build: the agent's plan, ticked as files are saved. Going live is its last stage. */}
        {isBuild && message.plan && (
          <PlanCard plan={message.plan} working={isWorking} goLive={goLiveStage(message)} />
        )}

        {message.content &&
          (message.status === "incomplete" ? (
            <div className="text-muted-foreground text-sm leading-relaxed whitespace-pre-wrap">
              {message.content}
            </div>
          ) : message.status === "error" ? (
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

        {/* Stopped or failed with files saved: nothing is lost, the build can be continued */}
        {message.status === "incomplete" && message.artifact && (
          <div className="border-border bg-card flex w-full max-w-md flex-col gap-2.5 rounded-xl border p-3">
            <p className="text-sm font-medium">
              {message.artifact.progress
                ? `${message.artifact.progress.done} of ${message.artifact.progress.total} files are saved. Nothing is lost.`
                : "The files so far are saved. Nothing is lost."}
            </p>
            <div className="flex flex-wrap gap-2">
              {message.artifact.canContinue && (
                <Button size="sm" onClick={() => onContinue?.(message.id)}>
                  <Play />
                  Continue building
                </Button>
              )}
              {message.artifact.canManage && (
                <Button size="sm" variant="outline" asChild>
                  <a href={`/api/runs/${message.artifact.runId}/zip`} download>
                    <Download />
                    Partial .zip
                  </a>
                </Button>
              )}
            </div>
            {message.artifact.canContinue && continueModelLabel && (
              <p className="text-muted-foreground text-xs">
                Continues with {continueModelLabel}. To use another coding model, choose it in the
                model menu first.
              </p>
            )}
            <p className="text-muted-foreground text-xs">
              Or type a change. It will be applied, and then the remaining files are finished.
            </p>
          </div>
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
          !message.artifact.incomplete &&
          message.artifact.liveStatus === "idle" &&
          !message.liveQuestionHidden && (
            <LiveQuestion
              kind={message.artifact.kind}
              onRun={() => onRunLive?.(message.id)}
              onDismiss={() => onDismissLiveQuestion?.(message.id)}
            />
          )}

        {message.modelId && !isResearch && message.status !== "working" && (
          <div className="flex items-center gap-1.5">
            {/* Read the reply out loud (only for finished, real answers) */}
            {message.content && message.status === "done" && (
              <SpeakButton messageId={message.id} text={message.content} />
            )}
            <span className="text-muted-foreground text-xs">
              {MODELS[message.modelId].label}
              {message.stopped && " · stopped"}
            </span>
          </div>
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
        {voiceBlock}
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
