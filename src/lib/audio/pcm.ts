// Sound helpers for the live conversation.
// To Gemini we send 16,000 samples per second as 16-bit numbers. It answers with 24,000 per second.
// Over the internet the numbers travel as base64 text.

import { TARGET_SAMPLE_RATE } from "./processing";

// Turns microphone sound into 16,000 samples per second, piece by piece.
// (audio.ts downsample() needs the whole recording; this one handles a stream,
// remembering where the last piece ended so there are no clicks between pieces.)
export class StreamResampler {
  private ratio: number;
  private window: number; // how many input samples are averaged into one output sample
  private buffer = new Float32Array(0);
  private position = 0; // where the next output sample starts inside the buffer

  constructor(inRate: number, outRate: number = TARGET_SAMPLE_RATE) {
    this.ratio = inRate / outRate;
    this.window = Math.max(1, Math.round(this.ratio));
  }

  process(input: Float32Array): Float32Array {
    const all = new Float32Array(this.buffer.length + input.length);
    all.set(this.buffer);
    all.set(input, this.buffer.length);

    const out = new Float32Array(Math.ceil(all.length / this.ratio) + 1);
    let count = 0;
    let at = this.position;

    while (Math.floor(at) + this.window <= all.length) {
      const start = Math.floor(at);
      let sum = 0;
      for (let i = 0; i < this.window; i++) sum += all[start + i];
      out[count++] = sum / this.window;
      at += this.ratio;
    }

    // Keep what is not used yet for the next piece
    const used = Math.floor(at);
    this.buffer = all.slice(used);
    this.position = at - used;

    return out.slice(0, count);
  }
}

// -1..1 decimals -> 16-bit whole numbers
export function floatToPcm16(samples: Float32Array): Int16Array {
  const out = new Int16Array(samples.length);
  for (let i = 0; i < samples.length; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    out[i] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
  }
  return out;
}

// 16-bit whole numbers -> -1..1 decimals
export function pcm16ToFloat(samples: Int16Array): Float32Array {
  const out = new Float32Array(samples.length);
  for (let i = 0; i < samples.length; i++) out[i] = samples[i] / (samples[i] < 0 ? 0x8000 : 0x7fff);
  return out;
}

export function pcm16ToBase64(samples: Int16Array): string {
  const bytes = new Uint8Array(samples.buffer, samples.byteOffset, samples.byteLength);
  let text = "";
  const piece = 0x8000; // a few thousand at a time, so the browser does not run out of room
  for (let i = 0; i < bytes.length; i += piece) {
    text += String.fromCharCode(...bytes.subarray(i, i + piece));
  }
  return btoa(text);
}

export function base64ToPcm16(base64: string): Int16Array {
  const text = atob(base64);
  const bytes = new Uint8Array(text.length);
  for (let i = 0; i < text.length; i++) bytes[i] = text.charCodeAt(i);
  return new Int16Array(bytes.buffer, 0, Math.floor(bytes.length / 2));
}

// "audio/pcm;rate=24000" -> 24000
export function rateFromMimeType(mimeType: string | undefined, fallback = 24000): number {
  const match = /rate=(\d+)/.exec(mimeType ?? "");
  return match ? Number(match[1]) : fallback;
}

// Takes the microphone sound piece by piece and hands out 100 millisecond pieces, ready to send to Gemini:
// 16,000 samples per second, 16-bit, as base64 text.
export class PcmBatcher {
  private resampler: StreamResampler;
  private pending: Int16Array[] = [];
  private pendingSamples = 0;

  constructor(
    inRate: number,
    private onBatch: (base64Pcm16k: string) => void,
  ) {
    this.resampler = new StreamResampler(inRate);
  }

  push(chunk: Float32Array) {
    const pcm = floatToPcm16(this.resampler.process(chunk));
    this.pending.push(pcm);
    this.pendingSamples += pcm.length;

    if (this.pendingSamples >= TARGET_SAMPLE_RATE / 10) this.flush();
  }

  // Sends what is left (less than one full piece). Called when the recording ends,
  // so the last fraction of a second is not lost.
  flush() {
    if (this.pendingSamples === 0) return;

    const joined = new Int16Array(this.pendingSamples);
    let offset = 0;
    for (const piece of this.pending) {
      joined.set(piece, offset);
      offset += piece.length;
    }
    this.pending = [];
    this.pendingSamples = 0;
    this.onBatch(pcm16ToBase64(joined));
  }
}
