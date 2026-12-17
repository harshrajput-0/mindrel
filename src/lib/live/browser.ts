// Puts the real microphone, speaker and connection into a LiveSession (browser)

import { LiveSession, type LiveSessionCallbacks, type LiveSessionOptions } from "./session";
import { connectLive } from "./connect";
import { fetchLiveToken } from "./token";
import { LivePlayer, MicStreamer } from "@/lib/audio";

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
