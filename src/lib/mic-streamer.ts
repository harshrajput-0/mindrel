// Sends the microphone to the live conversation (browser only).
// Like MicRecorder, but instead of keeping the sound it hands it out right away,
// as base64 text pieces of 100 milliseconds, ready to be sent to Gemini.

import { PcmBatcher } from "@/lib/live-audio";
import { rmsLevel } from "@/lib/audio";
import { WORKLET_CODE, micErrorMessage, isMicSupported } from "@/lib/mic-recorder";

export interface MicStreamHandlers {
  onChunk: (base64Pcm16k: string) => void; // 16,000 samples per second, 16-bit, mono
  onLevel: (level: number) => void; // how loud it is right now (0 = silence)
}

export class MicStreamer {
  private stream: MediaStream | null = null;
  private context: AudioContext | null = null;
  constructor(private handlers: MicStreamHandlers) {}

  async start(): Promise<void> {
    if (!isMicSupported()) {
      throw new Error(
        "This browser cannot record audio. (The microphone needs https or localhost.)",
      );
    }

    this.context = new AudioContext();

    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        // echoCancellation matters here: it stops the microphone from hearing the AI's own voice
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
      await this.context.resume();

      const url = URL.createObjectURL(new Blob([WORKLET_CODE], { type: "application/javascript" }));
      try {
        await this.context.audioWorklet.addModule(url);
      } finally {
        URL.revokeObjectURL(url);
      }

      const batcher = new PcmBatcher(this.context.sampleRate, this.handlers.onChunk);
      const source = this.context.createMediaStreamSource(this.stream);
      const capture = new AudioWorkletNode(this.context, "mic-capture");

      capture.port.onmessage = (event: MessageEvent<Float32Array>) => {
        this.handlers.onLevel(rmsLevel(event.data));
        batcher.push(event.data);
      };

      // The worklet only runs while connected to the speakers: the volume is 0, so nothing is heard
      const mute = this.context.createGain();
      mute.gain.value = 0;
      source.connect(capture);
      capture.connect(mute);
      mute.connect(this.context.destination);
    } catch (err) {
      this.stop();
      throw new Error(micErrorMessage(err));
    }
  }

  stop() {
    this.stream?.getTracks().forEach((track) => track.stop()); // turns the microphone light off
    this.stream = null;
    this.context?.close().catch(() => {});
    this.context = null;
  }
}
