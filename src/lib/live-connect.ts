// The real connection to Gemini (browser). The Google SDK does the WebSocket work.
// It signs in with a one-time token from our server (/api/voice/token), never with your API key.

import { GoogleGenAI } from "@google/genai";
import type { ConnectOptions, LiveConnection } from "@/lib/live-session";

export async function connectLive(options: ConnectOptions): Promise<LiveConnection> {
  // Tokens only work with the "v1alpha" version of the API
  const ai = new GoogleGenAI({ apiKey: options.token, httpOptions: { apiVersion: "v1alpha" } });

  const session = await ai.live.connect({
    model: options.model,
    config: options.config,
    callbacks: {
      onmessage: options.onMessage,
      onerror: (event) => options.onError(event.message || "The connection failed."),
      onclose: (event) => options.onClose({ reason: event.reason, code: event.code }),
    },
  });

  return {
    sendAudio: (data) =>
      session.sendRealtimeInput({ audio: { data, mimeType: "audio/pcm;rate=16000" } }),
    endAudio: () => session.sendRealtimeInput({ audioStreamEnd: true }),
    close: () => session.close(),
  };
}
