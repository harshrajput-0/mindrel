"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { decodeWav16, waveformBars } from "@/lib/audio";
import { cn } from "@/lib/utils";

const BARS = 38;
const SPEEDS = [1, 1.5, 2];

// Only one voice message plays at a time: starting one stops the other
let nowPlaying: HTMLAudioElement | null = null;

function formatTime(seconds: number): string {
  const whole = Math.max(0, Math.round(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

interface VoiceMessagePlayerProps {
  src: string; // the recording (a blob address made in the browser)
  status?: "uploading" | "ready" | "error";
}

// A voice message in the chat: play and pause, a waveform you can click or drag to jump,
// the time, and a speed button. It plays the recording that is already in the browser.
export function VoiceMessagePlayer({ src, status }: VoiceMessagePlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [bars, setBars] = useState<number[]>(() => new Array(BARS).fill(0.12));
  const [duration, setDuration] = useState(0);
  const [position, setPosition] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speedIndex, setSpeedIndex] = useState(0);
  const [unplayable, setUnplayable] = useState(false);

  // The waveform is drawn from the recording itself
  useEffect(() => {
    let cancelled = false;

    fetch(src)
      .then((res) => res.arrayBuffer())
      .then((buffer) => {
        const wav = decodeWav16(buffer);
        if (cancelled || !wav) return;
        setBars(waveformBars(wav.samples, BARS));
        setDuration(wav.samples.length / wav.sampleRate);
      })
      .catch(() => {
        // The recording cannot be read: the flat bars stay, and playing still works if the browser can
      });

    return () => {
      cancelled = true;
    };
  }, [src]);

  // While playing, move the progress smoothly (the audio element only reports a few times a second)
  useEffect(() => {
    if (!playing) return;

    let frame = 0;
    const loop = () => {
      setPosition(audioRef.current?.currentTime ?? 0);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    return () => cancelAnimationFrame(frame);
  }, [playing]);

  // If this message leaves the screen while playing, stop
  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      audio?.pause();
      if (nowPlaying === audio) nowPlaying = null;
    };
  }, []);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused) {
      if (nowPlaying && nowPlaying !== audio) nowPlaying.pause();
      nowPlaying = audio;
      audio.playbackRate = SPEEDS[speedIndex];
      audio.play().catch(() => setUnplayable(true));
    } else {
      audio.pause();
    }
  };

  const changeSpeed = () => {
    const next = (speedIndex + 1) % SPEEDS.length;
    setSpeedIndex(next);
    if (audioRef.current) audioRef.current.playbackRate = SPEEDS[next];
  };

  // Jump to the place that was clicked on the waveform
  const seekTo = (clientX: number, element: HTMLElement) => {
    const audio = audioRef.current;
    if (!audio || duration === 0) return;

    const box = element.getBoundingClientRect();
    const share = Math.max(0, Math.min(1, (clientX - box.left) / box.width));
    audio.currentTime = share * duration;
    setPosition(audio.currentTime);
  };

  const seekBy = (seconds: number) => {
    const audio = audioRef.current;
    if (!audio || duration === 0) return;
    audio.currentTime = Math.max(0, Math.min(duration, audio.currentTime + seconds));
    setPosition(audio.currentTime);
  };

  const uploading = status === "uploading";
  const progress = duration > 0 ? position / duration : 0;
  const filled = Math.round(progress * BARS);
  const dragging = useRef(false);

  return (
    <div className="bg-muted text-foreground flex w-70 max-w-full items-center gap-2.5 rounded-2xl p-2 pr-3">
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          setPosition(0);
          if (audioRef.current) audioRef.current.currentTime = 0;
        }}
        onError={() => setUnplayable(true)}
      />

      {uploading ? (
        <span
          className="border-foreground/25 border-t-foreground size-9 shrink-0 animate-spin rounded-full border-2"
          role="status"
          aria-label="Uploading voice message"
        />
      ) : (
        <button
          type="button"
          onClick={toggle}
          disabled={unplayable}
          aria-label={playing ? "Pause voice message" : "Play voice message"}
          className="grid size-9 shrink-0 place-items-center rounded-full bg-(--voice-accent) text-white transition-transform active:scale-90 disabled:opacity-40"
        >
          {playing ? (
            <Pause className="size-4 fill-current" />
          ) : (
            <Play className="size-4 fill-current" />
          )}
        </button>
      )}

      <div
        role="slider"
        tabIndex={uploading ? -1 : 0}
        aria-label="Position in the voice message"
        aria-valuemin={0}
        aria-valuemax={Math.round(duration)}
        aria-valuenow={Math.round(position)}
        className={cn(
          "flex h-8 min-w-0 flex-1 cursor-pointer items-center gap-px overflow-hidden",
          uploading && "opacity-45",
        )}
        onPointerDown={(e) => {
          dragging.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          seekTo(e.clientX, e.currentTarget);
        }}
        onPointerMove={(e) => dragging.current && seekTo(e.clientX, e.currentTarget)}
        onPointerUp={() => (dragging.current = false)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") seekBy(1);
          else if (e.key === "ArrowLeft") seekBy(-1);
          else return;
          e.preventDefault();
        }}
      >
        {bars.map((bar, i) => (
          <i
            key={i}
            className={cn(
              "w-0.75 max-w-1 min-w-0.5 flex-1 rounded-full",
              i < filled ? "bg-(--voice-accent)" : "bg-foreground/25",
            )}
            style={{ height: `${Math.round(6 + bar * 22)}px` }}
          />
        ))}
      </div>

      <div className="flex w-15 shrink-0 flex-col items-end gap-0.5">
        <span
          className={cn(
            "text-xs whitespace-nowrap tabular-nums",
            status === "error" ? "text-destructive" : "text-muted-foreground",
          )}
        >
          {uploading
            ? "Uploading…"
            : status === "error"
              ? "Not sent"
              : formatTime(playing || position > 0 ? position : duration)}
        </span>
        {!uploading && (
          <button
            type="button"
            onClick={changeSpeed}
            aria-label="Playback speed"
            className="bg-foreground/10 rounded-full px-1.5 text-[11px] font-semibold"
          >
            {SPEEDS[speedIndex]}x
          </button>
        )}
      </div>
    </div>
  );
}
