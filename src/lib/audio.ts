// Small helpers to turn microphone sound into a WAV file.
// Speech is recorded as 16,000 samples per second, mono: small, and what speech models expect.

export const TARGET_SAMPLE_RATE = 16000;

// The microphone gives sound in many small pieces: glue them into one
export function joinChunks(chunks: Float32Array[]): Float32Array {
  const total = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const joined = new Float32Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    joined.set(chunk, offset);
    offset += chunk.length;
  }
  return joined;
}

// 48,000 samples per second -> 16,000: every 3 samples become their average
export function downsample(input: Float32Array, inRate: number, outRate: number): Float32Array {
  if (outRate >= inRate) return input;

  const ratio = inRate / outRate;
  const out = new Float32Array(Math.floor(input.length / ratio));

  for (let i = 0; i < out.length; i++) {
    const start = Math.floor(i * ratio);
    const end = Math.min(input.length, Math.floor((i + 1) * ratio));
    let sum = 0;
    for (let j = start; j < end; j++) sum += input[j];
    out[i] = sum / Math.max(1, end - start);
  }

  return out;
}

// How loud is this piece of sound? 0 = silence, about 0.1 = normal speech, 1 = the maximum
export function rmsLevel(samples: Float32Array): number {
  if (samples.length === 0) return 0;
  let sum = 0;
  for (let i = 0; i < samples.length; i++) sum += samples[i] * samples[i];
  return Math.sqrt(sum / samples.length);
}

// Samples (-1 to 1) -> a WAV file (16-bit, mono)
export function encodeWav(samples: Float32Array, sampleRate: number): Blob {
  const bytesPerSample = 2;
  const buffer = new ArrayBuffer(44 + samples.length * bytesPerSample);
  const view = new DataView(buffer);

  const writeText = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i));
  };

  // The 44-byte WAV header
  writeText(0, "RIFF");
  view.setUint32(4, 36 + samples.length * bytesPerSample, true);
  writeText(8, "WAVE");
  writeText(12, "fmt ");
  view.setUint32(16, 16, true); // size of this part
  view.setUint16(20, 1, true); // 1 = plain PCM
  view.setUint16(22, 1, true); // 1 channel (mono)
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * bytesPerSample, true); // bytes per second
  view.setUint16(32, bytesPerSample, true); // bytes per sample
  view.setUint16(34, 16, true); // bits per sample
  writeText(36, "data");
  view.setUint32(40, samples.length * bytesPerSample, true);

  // The sound itself: each sample is squeezed into a whole number from -32768 to 32767
  for (let i = 0; i < samples.length; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(44 + i * bytesPerSample, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
  }

  return new Blob([buffer], { type: "audio/wav" });
}

// ---- Reading a WAV file back (used by the voice message player) ----

// A 16-bit WAV file -> its samples (-1 to 1). null if it is not one we can read.
export function decodeWav16(
  buffer: ArrayBuffer,
): { samples: Float32Array; sampleRate: number } | null {
  if (buffer.byteLength < 44) return null;

  const view = new DataView(buffer);
  const text = (offset: number, length: number) =>
    String.fromCharCode(...new Uint8Array(buffer, offset, length));

  if (text(0, 4) !== "RIFF" || text(8, 4) !== "WAVE") return null;

  // A WAV file is a list of "chunks": find the one that says how it is built ("fmt ") and the sound ("data")
  let sampleRate = 0;
  let channels = 0;
  let bits = 0;
  let offset = 12;

  while (offset + 8 <= buffer.byteLength) {
    const name = text(offset, 4);
    const size = view.getUint32(offset + 4, true);
    const start = offset + 8;

    if (name === "fmt ") {
      channels = view.getUint16(start + 2, true);
      sampleRate = view.getUint32(start + 4, true);
      bits = view.getUint16(start + 14, true);
    } else if (name === "data") {
      if (bits !== 16 || channels < 1 || sampleRate === 0) return null;

      const frames = Math.floor(Math.min(size, buffer.byteLength - start) / (2 * channels));
      const samples = new Float32Array(frames);
      for (let i = 0; i < frames; i++) {
        const value = view.getInt16(start + i * 2 * channels, true); // first channel only
        samples[i] = value / (value < 0 ? 0x8000 : 0x7fff);
      }
      return { samples, sampleRate };
    }

    offset = start + size + (size % 2); // chunks are padded to an even size
  }

  return null;
}

// Sound -> `count` bar heights (0 to 1): how loud each slice of the recording is
export function waveformBars(samples: Float32Array, count: number): number[] {
  const bars: number[] = new Array(count).fill(0);
  if (samples.length === 0 || count <= 0) return bars.map(() => 0.1);

  const sliceSize = samples.length / count;
  let loudest = 0;

  for (let i = 0; i < count; i++) {
    const start = Math.floor(i * sliceSize);
    const end = Math.max(start + 1, Math.floor((i + 1) * sliceSize));
    let sum = 0;
    for (let j = start; j < end && j < samples.length; j++) sum += samples[j] * samples[j];
    bars[i] = Math.sqrt(sum / (end - start));
    loudest = Math.max(loudest, bars[i]);
  }

  if (loudest === 0) return bars.map(() => 0.1); // silence: small, even bars

  // The loudest slice is the tallest. The square root lifts quiet parts so they are still visible.
  return bars.map((bar) => Math.max(0.1, Math.sqrt(bar / loudest)));
}
