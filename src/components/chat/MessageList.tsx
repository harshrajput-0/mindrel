"use client";

import { useCallback, useEffect, useRef } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageBubble } from "./MessageBubble";
import type { ChatMessage } from "@/lib/types";

interface MessageListProps {
  messages: ChatMessage[];
  openId?: string | null;
  onOpenArtifact?: (messageId: string) => void;
  onRetry?: (messageId: string) => void;
  onRunLive?: (messageId: string) => void;
  onDismissLiveQuestion?: (messageId: string) => void;
  onContinue?: (messageId: string) => void;
  continueModelLabel?: string;
  onFindSimilar?: (url: string) => void;
}

const NEAR_BOTTOM_PX = 80; // closer than this to the bottom = "at the bottom"

export function MessageList({
  messages,
  openId,
  onOpenArtifact,
  onRetry,
  onRunLive,
  onDismissLiveQuestion,
  onContinue,
  continueModelLabel,
  onFindSimilar,
}: MessageListProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const stickRef = useRef(true); // true = follow new content to the bottom
  const grabbingRef = useRef(false); // finger / mouse is on the scroll area
  const rafRef = useRef(0);

  // Glide to the bottom a little each frame (instead of jumping instantly).
  // Stops by itself when we arrive or when the user scrolls away.
  const followBottom = useCallback(() => {
    if (rafRef.current) return;
    const step = () => {
      rafRef.current = 0;
      const el = viewportRef.current;
      if (!el || !stickRef.current) return;
      const distance = el.scrollHeight - el.clientHeight - el.scrollTop;
      if (distance <= 1) return;
      el.scrollTop += Math.ceil(distance * 0.18);
      rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
  }, []);

  useEffect(() => {
    const el = viewportRef.current;
    const content = contentRef.current;
    if (!el || !content) return;

    const releaseFollow = () => {
      stickRef.current = false;
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    };

    // The user scrolled up with the wheel / keys: let go immediately
    const onWheel = (e: WheelEvent) => {
      if (e.deltaY < 0) releaseFollow();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (["ArrowUp", "PageUp", "Home"].includes(e.key)) releaseFollow();
    };
    const onScroll = () => {
      const distance = el.scrollHeight - el.clientHeight - el.scrollTop;
      if (distance < NEAR_BOTTOM_PX) {
        stickRef.current = true; // back at the bottom: follow again
      } else if (grabbingRef.current) {
        releaseFollow(); // dragged away (touch or scrollbar)
      }
    };
    const grab = () => (grabbingRef.current = true);
    const release = () => (grabbingRef.current = false);

    const root = el.parentElement; // includes the scrollbar
    el.addEventListener("wheel", onWheel, { passive: true });
    el.addEventListener("keydown", onKeyDown);
    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("touchstart", grab, { passive: true });
    root?.addEventListener("pointerdown", grab);
    window.addEventListener("pointerup", release);
    window.addEventListener("touchend", release);

    // Anything that makes the content taller (streaming text, new build
    // steps, expanding a step) lands here, so we only follow when allowed.
    const observer = new ResizeObserver(() => {
      if (stickRef.current) followBottom();
    });
    observer.observe(content);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("keydown", onKeyDown);
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("touchstart", grab);
      root?.removeEventListener("pointerdown", grab);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("touchend", release);
    };
  }, [followBottom]);

  // The user just sent something: always jump back to following
  const count = messages.length;
  useEffect(() => {
    if (messages[count - 2]?.role === "user") {
      stickRef.current = true;
      followBottom();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, followBottom]);

  return (
    <ScrollArea viewportRef={viewportRef} className="min-h-0 flex-1">
      <div ref={contentRef} className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6">
        {messages.map((message) => (
          <MessageBubble
            key={message.id}
            message={message}
            openId={openId}
            onOpenArtifact={onOpenArtifact}
            onRetry={onRetry}
            onRunLive={onRunLive}
            onDismissLiveQuestion={onDismissLiveQuestion}
            onContinue={onContinue}
            continueModelLabel={continueModelLabel}
            onFindSimilar={onFindSimilar}
          />
        ))}
      </div>
    </ScrollArea>
  );
}
