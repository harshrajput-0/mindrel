"use client";

import { useEffect } from "react";
import {
  Pause,
  Volume2
} from "lucide-react";
// import { Pause } from "@filled-lucide/react";
import { Button } from "@/components/ui/button";
import { useSpeech } from "@/hooks/useSpeech";
import { stopIfSpeaking } from "@/lib/speech";

interface SpeakButtonProps {
  messageId: string;
  text: string; // the reply (Markdown): it is cleaned before being read
}

// Small speaker under an assistant reply. Click to hear it, click again to stop.
export function SpeakButton({ messageId, text }: SpeakButtonProps) {
  const { supported, speakingId, speak, stop } = useSpeech();
  const isSpeaking = speakingId === messageId;

  // If this message goes away while it is being read, stop reading
  useEffect(() => () => stopIfSpeaking(messageId), [messageId]);

  // Some browsers have no voice: then the button is simply not shown
  if (!supported) return null;

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-xs"
      className="text-muted-foreground"
      aria-label={isSpeaking ? "Stop reading" : "Read aloud"}
      title={isSpeaking ? "Stop reading" : "Read aloud"}
      onClick={() => (isSpeaking ? stop() : speak(messageId, text))}
    >
      {/* {isSpeaking ? <Square className="fill-current" /> : <Volume2 />} */}
      {/* {isSpeaking ? <Volume2 className="animate-pulse" /> : <Volume2 />} */}
      {isSpeaking ? <Pause /> : <Volume2 />}
    </Button>
  );
}
