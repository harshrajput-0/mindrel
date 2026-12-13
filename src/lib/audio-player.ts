// Plays the AI's voice (browser only).
// Gemini sends the voice in many small pieces. Each piece is scheduled to start
// exactly when the previous one ends, so the voice is smooth.

import { base64ToPcm16, pcm16ToFloat } from "@/lib/live-audio";
import { rmsLevel } from "@/lib/audio";

export class LivePlayer {
  private context: AudioContext;
  private analyser: AnalyserNode;
  private sources = new Set<AudioBufferSourceNode>();
  private nextStart = 0; // when the next piece should start playing
  private levelData: Float32Array<ArrayBuffer>;

  // onIdle is called when everything that was queued has finished playing
  constructor(private onIdle: () => void) {
    this.context = new AudioContext();
    this.analyser = this.context.createAnalyser();
    this.analyser.fftSize = 512;
    this.levelData = new Float32Array(this.analyser.fftSize);
    this.analyser.connect(this.context.destination);
  }

  async resume() {
    await this.context.resume();
  }

  enqueue(base64Pcm: string, sampleRate: number) {
    const samples = pcm16ToFloat(base64ToPcm16(base64Pcm));
    if (samples.length === 0) return;

    const buffer = this.context.createBuffer(1, samples.length, sampleRate);
    buffer.copyToChannel(new Float32Array(samples), 0);

    // Some browsers start the sound system paused until the page has been clicked
    if (this.context.state === "suspended") void this.context.resume();

    const source = this.context.createBufferSource();
    source.buffer = buffer;
    source.connect(this.analyser);

    // A short head start when nothing is playing, so the first piece is not cut
    const now = this.context.currentTime;
    const startAt = Math.max(this.nextStart, now + 0.06);
    source.start(startAt);
    this.nextStart = startAt + buffer.duration;

    this.sources.add(source);
    source.onended = () => {
      this.sources.delete(source);
      if (this.sources.size === 0) this.onIdle();
    };
  }

  // The user started talking: stop the voice right now
  interrupt() {
    for (const source of this.sources) {
      source.onended = null;
      try {
        source.stop();
      } catch {
        // already finished
      }
    }
    this.sources.clear();
    this.nextStart = 0;
  }

  isPlaying(): boolean {
    return this.sources.size > 0;
  }

  // How loud the voice is right now (0 to 1), for the moving indicator
  getLevel(): number {
    this.analyser.getFloatTimeDomainData(this.levelData);
    return rmsLevel(this.levelData);
  }

  close() {
    this.interrupt();
    this.context.close().catch(() => {});
  }
}
