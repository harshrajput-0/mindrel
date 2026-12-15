// Records the microphone (browser only).
// Sound goes through a small "AudioWorklet" that hands us the raw samples, and
// we also get how loud it is (for the waveform and for noticing silence).

import { joinChunks, downsample, rmsLevel, TARGET_SAMPLE_RATE } from "@/lib/audio";
import { PcmBatcher } from "@/lib/live-audio";

// The worklet runs on the audio thread, so it is plain JavaScript in a string.
// It collects 2048 samples, then sends them to us.
export const WORKLET_CODE = `
class MicCapture extends AudioWorkletProcessor {
  constructor() {
    super();
    this.buffer = new Float32Array(2048);
    this.filled = 0;
  }
  process(inputs) {
    const channel = inputs[0] && inputs[0][0];
    if (channel) {
      for (let i = 0; i < channel.length; i++) {
        this.buffer[this.filled++] = channel[i];
        if (this.filled === this.buffer.length) {
          this.port.postMessage(this.buffer.slice(0));
          this.filled = 0;
        }
      }
    }
    return true;
  }
}
registerProcessor("mic-capture", MicCapture);
`;

export function isMicSupported(): boolean {
  return (
    typeof navigator !== "undefined" &&
    !!navigator.mediaDevices?.getUserMedia &&
    typeof AudioContext !== "undefined" &&
    typeof AudioWorkletNode !== "undefined"
  );
}

export function micErrorMessage(err: unknown): string {
  const name = err instanceof DOMException ? err.name : "";
  if (name === "NotAllowedError" || name === "SecurityError") {
    return "Microphone access is blocked. Allow it in your browser's address bar, then try again.";
  }
  if (name === "NotFoundError" || name === "OverconstrainedError") {
    return "No microphone was found.";
  }
  if (name === "NotReadableError") {
    return "The microphone is being used by another app.";
  }
  return "Could not start the microphone.";
}

export class MicRecorder {
  private stream: MediaStream | null = null;
  private context: AudioContext | null = null;
  private chunks: Float32Array[] = [];
  private batcher: PcmBatcher | null = null;

  // onLevel is called many times a second with how loud the sound is right now.
  // onStream (optional) gets the sound as it is recorded, in 100 millisecond pieces ready to send
  // to Gemini (used to show the words while you speak).
  constructor(
    private onLevel: (level: number) => void,
    private onStream?: (base64Pcm16k: string) => void,
  ) {}

  async start(): Promise<void> {
    if (!isMicSupported()) {
      throw new Error(
        "This browser cannot record audio. (The microphone needs https or localhost.)",
      );
    }

    // Made first, while the click is still fresh, so the browser lets it run
    this.context = new AudioContext();

    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });

      await this.context.resume();

      const url = URL.createObjectURL(new Blob([WORKLET_CODE], { type: "application/javascript" }));
      try {
        await this.context.audioWorklet.addModule(url);
      } finally {
        URL.revokeObjectURL(url);
      }

      const source = this.context.createMediaStreamSource(this.stream);
      const capture = new AudioWorkletNode(this.context, "mic-capture");
      this.batcher = this.onStream ? new PcmBatcher(this.context.sampleRate, this.onStream) : null;

      capture.port.onmessage = (event: MessageEvent<Float32Array>) => {
        this.chunks.push(event.data);
        this.onLevel(rmsLevel(event.data));
        this.batcher?.push(event.data);
      };

      // The worklet only runs when it is connected to the speakers. Its output is
      // silence, and the volume is 0 as well, so nothing is heard.
      const mute = this.context.createGain();
      mute.gain.value = 0;
      source.connect(capture);
      capture.connect(mute);
      mute.connect(this.context.destination);
    } catch (err) {
      this.release();
      throw new Error(micErrorMessage(err));
    }
  }

  // Stops, and gives back what was recorded: mono, 16,000 samples per second
  stop(): Float32Array {
    this.batcher?.flush(); // the last bit of sound also goes to the live words
    const rate = this.context?.sampleRate ?? TARGET_SAMPLE_RATE;
    const samples = downsample(joinChunks(this.chunks), rate, TARGET_SAMPLE_RATE);
    this.release();
    return samples;
  }

  // Stops and throws the recording away
  cancel() {
    this.release();
  }

  private release() {
    this.stream?.getTracks().forEach((track) => track.stop()); // turns the microphone light off
    this.stream = null;
    this.context?.close().catch(() => {});
    this.context = null;
    this.batcher = null;
    this.chunks = [];
  }
}
