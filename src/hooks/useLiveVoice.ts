"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createBrowserLiveSession } from "@/lib/live-browser";
import type { LivePhase, LiveSession, LiveStatus } from "@/lib/live-session";
import { LIVE_MODELS } from "@/lib/data/voice-models";
import { buildVoiceInstruction } from "@/lib/live-prompt";
import { isMicSupported } from "@/lib/mic-recorder";
import type { ChatMessage } from "@/lib/types";

interface UseLiveVoiceOptions {
  messages: ChatMessage[]; // the chat so far (the voice is told about it)
  startVoiceMessage: (role: "user" | "assistant") => string; // adds an empty message to the chat
  appendVoiceText: (id: string, text: string) => void; // adds words to that message
}

const noSubscribe = () => () => {};

// The wave button: a spoken conversation with the AI.
// The words of both sides also appear in the chat, as normal messages.
export function useLiveVoice({
  messages,
  startVoiceMessage,
  appendVoiceText,
}: UseLiveVoiceOptions) {
  const supported = useSyncExternalStore(noSubscribe, isMicSupported, () => false);

  const [status, setStatus] = useState<LiveStatus>("idle");
  const [phase, setPhase] = useState<LivePhase>("listening");
  const [muted, setMuted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sessionRef = useRef<LiveSession | null>(null);

  // Which chat messages the current turn is writing into. "ended" means the AI finished
  // (or was interrupted): the next words you say start a new message.
  const turnRef = useRef({
    userId: null as string | null,
    assistantId: null as string | null,
    ended: false,
  });

  // The call lasts longer than one render, so it reads the newest values from here
  const latestRef = useRef({ messages, startVoiceMessage, appendVoiceText });
  useEffect(() => {
    latestRef.current = { messages, startVoiceMessage, appendVoiceText };
  });

  const resetTurn = () => {
    turnRef.current = { userId: null, assistantId: null, ended: false };
  };

  const start = () => {
    if (sessionRef.current || !supported) return;

    setError(null);
    setMuted(false);
    setPhase("listening");
    setStatus("connecting");
    resetTurn();

    const history = latestRef.current.messages.map((m) => ({ role: m.role, content: m.content }));

    const session = createBrowserLiveSession(
      { models: LIVE_MODELS, systemInstruction: buildVoiceInstruction(history) },
      {
        onStatus: setStatus,
        onPhase: setPhase,

        onUserText: (text) => {
          const turn = turnRef.current;
          if (turn.ended) resetTurn(); // you are talking again: a new turn
          const current = turnRef.current;
          if (!current.userId) current.userId = latestRef.current.startVoiceMessage("user");
          latestRef.current.appendVoiceText(current.userId, text);
        },

        onAssistantText: (text) => {
          if (turnRef.current.ended && !turnRef.current.assistantId) resetTurn();
          const current = turnRef.current;
          if (!current.assistantId)
            current.assistantId = latestRef.current.startVoiceMessage("assistant");
          latestRef.current.appendVoiceText(current.assistantId, text);
        },

        onTurnEnd: () => {
          turnRef.current.ended = true;
        },

        onEnded: (reason) => {
          sessionRef.current = null;
          setStatus("idle");
          setPhase("listening");
          setMuted(false);
          if (reason) setError(reason);
        },
      },
    );

    sessionRef.current = session;
    void session.start(); // called right here, in the click, so the browser allows the sound
  };

  const end = () => sessionRef.current?.end();

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    sessionRef.current?.setMuted(next);
  };

  const getLevel = useCallback(() => sessionRef.current?.getLevel() ?? 0, []);

  // If the page goes away during a call, hang up (turns the microphone off)
  useEffect(() => {
    return () => sessionRef.current?.end();
  }, []);

  return {
    supported,
    status,
    phase,
    muted,
    error,
    clearError: () => setError(null),
    start,
    end,
    toggleMute,
    getLevel,
  };
}

export type LiveVoice = ReturnType<typeof useLiveVoice>;
