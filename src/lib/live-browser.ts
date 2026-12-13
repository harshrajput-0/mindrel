// Puts the real microphone, speaker and connection into a LiveSession (browser)

import {
  LiveSession,
  type LiveSessionCallbacks,
  type LiveSessionOptions,
} from "@/lib/live-session";
import { connectLive } from "@/lib/live-connect";
import { fetchLiveToken } from "@/lib/live-token";
import { LivePlayer } from "@/lib/audio-player";
import { MicStreamer } from "@/lib/mic-streamer";

export function createBrowserLiveSession(
  options: LiveSessionOptions,
  callbacks: LiveSessionCallbacks,
) {
  return new LiveSession(
    options,
    {
      getToken: fetchLiveToken,
      connect: connectLive,
      createPlayer: (onIdle) => new LivePlayer(onIdle),
      createMic: (handlers) => new MicStreamer(handlers),
    },
    callbacks,
  );
}
