// Sends the microphone to the live conversation (browser only).
// Like MicRecorder, but instead of keeping the sound it hands it out right away,
// as base64 text pieces of 100 milliseconds, ready to be sent to Gemini.

import { StreamResampler, floatToPcm16, pcm16ToBase64 } from "@/lib/live-audio";
import { rmsLevel, TARGET_SAMPLE_RATE } from "@/lib/audio";
import { WORKLET_CODE, micErrorMessage, isMicSupported } from "@/lib/mic-recorder";

const SEND_EVERY_SAMPLES = TARGET_SAMPLE_RATE / 10; // 100 milliseconds

export interface MicStreamHandlers {
  onChunk: (base64Pcm16k: string) => void; // 16,000 samples per second, 16-bit, mono
  onLevel: (level: number) => void; // how loud it is right now (0 = silence)
}

export class MicStreamer {
  private stream: MediaStream | null = null;
  private context: AudioContext | null = null;
  private pending: Int16Array[] = [];
  private pendingSamples = 0;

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

      const resampler = new StreamResampler(this.context.sampleRate);
      const source = this.context.createMediaStreamSource(this.stream);
      const capture = new AudioWorkletNode(this.context, "mic-capture");

      capture.port.onmessage = (event: MessageEvent<Float32Array>) => {
        this.handlers.onLevel(rmsLevel(event.data));

        const pcm = floatToPcm16(resampler.process(event.data));
        this.pending.push(pcm);
        this.pendingSamples += pcm.length;

        if (this.pendingSamples >= SEND_EVERY_SAMPLES) this.flush();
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

  private flush() {
    const joined = new Int16Array(this.pendingSamples);
    let offset = 0;
    for (const piece of this.pending) {
      joined.set(piece, offset);
      offset += piece.length;
    }
    this.pending = [];
    this.pendingSamples = 0;
    this.handlers.onChunk(pcm16ToBase64(joined));
  }

  stop() {
    this.stream?.getTracks().forEach((track) => track.stop()); // turns the microphone light off
    this.stream = null;
    this.context?.close().catch(() => {});
    this.context = null;
    this.pending = [];
    this.pendingSamples = 0;
  }
}
