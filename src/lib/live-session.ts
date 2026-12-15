// The live voice conversation: ONE object that runs the whole call.
//
//   microphone ──> Gemini (over a WebSocket) ──> voice + words
//
// It does not touch the screen itself: it tells the screen what is happening
// through "callbacks" (status, phase, words). The microphone, the speaker and the
// connection are handed to it from outside ("deps"), so it can also be tested
// without a browser (see the tests).

import { Modality, type LiveConnectConfig, type LiveServerMessage } from "@google/genai";
import { tryInOrder } from "@/lib/model-fallback";
import { rateFromMimeType } from "@/lib/live-audio";
import { explainCallEnded, explainLiveReason, explainStartFailure } from "@/lib/live-errors";
import type { VoiceModel } from "@/lib/data/voice-models";

// ---- what the outside world gives us ----

export interface LiveConnection {
  sendAudio: (base64Pcm16k: string) => void;
  endAudio?: () => void; // "that was all the sound": Gemini then finishes the words it was still working on
  close: () => void;
}

export interface ConnectOptions {
  model: string;
  token: string;
  config: LiveConnectConfig;
  onMessage: (message: LiveServerMessage) => void;
  onError: (message: string) => void;
  onClose: (info: { reason: string; code?: number }) => void;
}

export interface PlayerLike {
  enqueue: (base64Pcm: string, sampleRate: number) => void;
  interrupt: () => void;
  isPlaying: () => boolean;
  getLevel: () => number;
  close: () => void;
}

export interface MicLike {
  start: () => Promise<void>;
  stop: () => void;
}

export interface LiveSessionDeps {
  getToken: () => Promise<string>;
  connect: (options: ConnectOptions) => Promise<LiveConnection>;
  createPlayer: (onIdle: () => void) => PlayerLike;
  createMic: (handlers: {
    onChunk: (base64: string) => void;
    onLevel: (level: number) => void;
  }) => MicLike;
}

// ---- what we tell the screen ----

export type LiveStatus = "idle" | "connecting" | "live" | "reconnecting";
export type LivePhase = "listening" | "thinking" | "speaking";

export interface LiveSessionCallbacks {
  onStatus: (status: LiveStatus) => void;
  onPhase: (phase: LivePhase) => void;
  onUserText: (text: string) => void; // a few more words you said
  onAssistantText: (text: string) => void; // a few more words the AI said
  onTurnEnd: () => void; // the turn is over: the next words belong to a new message
  onEnded: (error?: string) => void; // the call is over (error = why, if it was not you)
}

export interface LiveSessionOptions {
  models: readonly VoiceModel[]; // tried in this order
  systemInstruction: string;
}

// ---- numbers ----

const CONNECT_TIMEOUT_MS = 12000;
const SPEECH_LEVEL = 0.02; // louder than this counts as the user talking
const THINKING_AFTER_MS = 900; // this long after you stop talking, with no answer yet: "Thinking"
const THINKING_MAX_MS = 8000; // "Thinking" never lasts longer than this
const IDLE_DELAY_MS = 400; // the voice must be silent this long before we say "Listening" again

// Cutting in while the AI talks. Gemini sends its answer faster than it is spoken, so the
// browser often holds seconds of voice that the server knows nothing about. The server
// cannot stop that: the browser must notice you talking and stop playing by itself.
const CUT_IN_LEVEL = 0.05; // your voice must be at least this loud...
const CUT_IN_RATIO = 0.8; // ...and louder than this share of the AI's own voice (its echo in your microphone is quieter)
const CUT_IN_MS = 200; // ...for this long (a cough or a click is shorter)
const TICK_MS = 100;
const RECONNECT_TRIES = 2;

// Reasons that mean "this model does not exist or is not available", not "our settings are wrong"
const MODEL_LEVEL_ERROR = /not found|404|permission|403|quota|429|exhausted|unavailable|503/i;

// Getting the token failed. Every model would fail the same way, so we stop at once.
class TokenError extends Error {}

interface Attempt {
  model: VoiceModel;
  minimal: boolean; // true: only the basic settings (in case an extra setting is not accepted)
}

export class LiveSession {
  private conn: LiveConnection | null = null;
  private player: PlayerLike | null = null;
  private mic: MicLike | null = null;
  private tickTimer: ReturnType<typeof setInterval> | null = null;
  private idleTimer: ReturnType<typeof setTimeout> | null = null;

  private ended = false;
  private muted = false;
  private status: LiveStatus = "idle";
  private phase: LivePhase = "listening";
  private used: Attempt | null = null; // the model and settings that worked
  private resumeHandle: string | null = null; // lets us come back to the same conversation
  private badModels = new Set<string>();
  private failures = new Map<string, string>(); // the first real reason each model failed

  private micLevel = 0;
  private lastSpeechAt = 0;
  private waitingForAnswer = false; // you spoke and the AI has not answered yet
  private turnOpen = false; // the AI is in the middle of an answer: the server may still be sending voice
  private dropAudio = false; // you cut in: the rest of that answer is thrown away
  private loudSince = 0; // since when your voice has been loud enough to cut in (0 = not loud)
  private lastLoudAt = 0;
  private thinkingSince = 0;

  constructor(
    private options: LiveSessionOptions,
    private deps: LiveSessionDeps,
    private callbacks: LiveSessionCallbacks,
  ) {}

  // ---- starting ----

  async start(): Promise<void> {
    this.setStatus("connecting");

    this.player = this.deps.createPlayer(() => this.onPlayerIdle());
    this.mic = this.deps.createMic({
      onChunk: (base64) => this.onMicChunk(base64),
      onLevel: (level) => this.onMicLevel(level),
    });

    try {
      await this.mic.start(); // asks for permission
    } catch (err) {
      this.finish(err instanceof Error ? err.message : "Could not start the microphone.");
      return;
    }
    if (this.ended) return; // you ended the call while the permission question was open

    try {
      const { result: conn, used } = await tryInOrder(
        this.buildAttempts(),
        (attempt) => this.tryOnce(attempt),
        (err) => !this.ended && !(err instanceof TokenError),
      );

      if (this.ended) {
        conn.close();
        return;
      }

      this.conn = conn;
      this.used = used;
      this.setStatus("live");
      this.tickTimer = setInterval(() => this.tick(), TICK_MS);
    } catch (err) {
      if (this.ended) return;
      this.finish(this.explainFailure(err));
    }
  }

  // Every model twice: with all the settings, then with only the basic ones
  private buildAttempts(): Attempt[] {
    return this.options.models.flatMap((model) => [
      { model, minimal: false },
      { model, minimal: true },
    ]);
  }

  // Why the call could not start (see live-errors.ts)
  private explainFailure(err: unknown): string {
    if (err instanceof TokenError) {
      const reason = explainLiveReason(err.message) ?? err.message;
      return `Could not start the live conversation. ${reason}`;
    }

    if (this.failures.size === 0) {
      return `Could not start the live conversation. ${err instanceof Error ? err.message : "Unknown error."}`;
    }

    return explainStartFailure(
      this.options.models
        .filter((model) => this.failures.has(model.id))
        .map((model) => ({ label: model.label, reason: this.failures.get(model.id) ?? "" })),
    );
  }

  private buildConfig(minimal: boolean, resumeHandle: string | null): LiveConnectConfig {
    const config: LiveConnectConfig = {
      responseModalities: [Modality.AUDIO],
      systemInstruction: this.options.systemInstruction,
      inputAudioTranscription: {}, // the words you said, as text
      outputAudioTranscription: {}, // the words the AI said, as text
    };

    if (!minimal) {
      config.contextWindowCompression = { slidingWindow: {} }; // long calls do not run out of memory
      config.sessionResumption = resumeHandle ? { handle: resumeHandle } : {}; // can come back after a drop
    }

    return config;
  }

  // One try with one model. Resolves when Gemini says "setup complete".
  private async tryOnce(
    attempt: Attempt,
    resumeHandle: string | null = null,
  ): Promise<LiveConnection> {
    if (attempt.minimal && this.badModels.has(attempt.model.id)) {
      throw new Error(`${attempt.model.label} is not available.`);
    }

    let token: string;
    try {
      token = await this.deps.getToken();
    } catch (err) {
      throw new TokenError(err instanceof Error ? err.message : "Could not get a voice token.");
    }
    const config = this.buildConfig(attempt.minimal, resumeHandle);

    let setupDone!: () => void;
    let setupFailed!: (error: Error) => void;
    const ready = new Promise<void>((resolve, reject) => {
      setupDone = resolve;
      setupFailed = reject;
    });
    ready.catch(() => {}); // the error is read below; this only stops a console warning

    const timer = setTimeout(
      () => setupFailed(new Error("The connection timed out.")),
      CONNECT_TIMEOUT_MS,
    );
    let isReady = false;
    let conn: LiveConnection | undefined;

    try {
      conn = await this.deps.connect({
        model: attempt.model.model,
        token,
        config,
        onMessage: (message) => {
          if (!isReady) {
            if (message.setupComplete) {
              isReady = true;
              setupDone();
            }
            return;
          }
          this.handleMessage(message);
        },
        onError: (message) => setupFailed(new Error(message)),
        onClose: (info) => {
          if (!isReady)
            setupFailed(
              new Error(info.reason || `The connection closed (code ${info.code ?? "?"}).`),
            );
          else if (this.conn === conn) this.handleClose(info);
        },
      });

      try {
        await ready;
      } catch (err) {
        conn.close();
        throw err;
      }
      return conn;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      if (!attempt.minimal && MODEL_LEVEL_ERROR.test(message)) this.badModels.add(attempt.model.id);
      if (!this.failures.has(attempt.model.id)) this.failures.set(attempt.model.id, message);
      throw err instanceof Error ? new Error(`${attempt.model.label}: ${err.message}`) : err;
    } finally {
      clearTimeout(timer);
    }
  }

  // ---- messages from Gemini ----

  private handleMessage(message: LiveServerMessage) {
    if (this.ended) return;

    const update = message.sessionResumptionUpdate;
    if (update?.newHandle && update.resumable !== false) this.resumeHandle = update.newHandle;

    const content = message.serverContent;
    if (!content) return;

    // You talked over the AI: stop its voice at once
    if (content.interrupted) {
      this.player?.interrupt();
      this.clearIdleTimer();
      this.turnOpen = false;
      this.dropAudio = false;
      this.waitingForAnswer = false;
      this.setPhase("listening");
      this.callbacks.onTurnEnd();
    }

    if (content.inputTranscription?.text)
      this.callbacks.onUserText(content.inputTranscription.text);
    if (content.outputTranscription?.text)
      this.callbacks.onAssistantText(content.outputTranscription.text);

    // The AI's voice
    for (const part of content.modelTurn?.parts ?? []) {
      const audio = part.inlineData;
      if (audio?.data && (audio.mimeType ?? "").startsWith("audio/")) {
        if (this.dropAudio) continue; // the rest of an answer you already cut off
        this.turnOpen = true;
        this.clearIdleTimer();
        this.waitingForAnswer = false;
        this.setPhase("speaking");
        this.player?.enqueue(audio.data, rateFromMimeType(audio.mimeType));
      }
    }

    if (content.turnComplete) {
      this.turnOpen = false;
      this.dropAudio = false;
      this.callbacks.onTurnEnd();
      // If the AI said nothing out loud, there is nothing to wait for
      if (!this.player?.isPlaying()) this.setPhase("listening");
    }
  }

  // The connection closed after the call had started
  private handleClose(info: { reason: string; code?: number }) {
    if (this.ended) return;
    this.conn = null;

    if (this.resumeHandle && this.used) {
      void this.reconnect();
    } else {
      this.finish(explainCallEnded(info.reason));
    }
  }

  private async reconnect() {
    const used = this.used;
    if (!used) return;

    this.setStatus("reconnecting");
    this.player?.interrupt();

    for (let tryNumber = 1; tryNumber <= RECONNECT_TRIES; tryNumber++) {
      try {
        const conn = await this.tryOnce(used, this.resumeHandle);
        if (this.ended) {
          conn.close();
          return;
        }
        this.conn = conn;
        this.setStatus("live");
        this.setPhase("listening");
        return;
      } catch {
        if (this.ended) return;
        await new Promise((resolve) => setTimeout(resolve, 800));
      }
    }

    this.finish(
      "The connection was lost and could not be restored. Check your internet connection and start a new conversation.",
    );
  }

  // ---- microphone ----

  private onMicChunk(base64: string) {
    if (this.muted || this.ended || this.status !== "live" || !this.conn) return;
    try {
      this.conn.sendAudio(base64);
    } catch {
      // the connection is closing: handleClose takes care of it
    }
  }

  private onMicLevel(level: number) {
    this.micLevel = this.muted ? 0 : level;
    this.watchForCutIn(level);

    if (!this.muted && level > SPEECH_LEVEL && this.phase !== "speaking") {
      this.lastSpeechAt = Date.now();
      this.waitingForAnswer = true;
      if (this.phase === "thinking") this.setPhase("listening"); // you started talking again
    }
  }

  // While the AI talks: are you talking over it?
  private watchForCutIn(level: number) {
    if (this.muted || this.phase !== "speaking" || !this.player) {
      this.loudSince = 0;
      return;
    }

    const now = Date.now();
    const ownVoice = this.player.getLevel(); // the AI's voice, which also leaks into the microphone
    const loud = level > CUT_IN_LEVEL && level > ownVoice * CUT_IN_RATIO;

    if (loud) {
      // A new loud moment after a quiet gap starts counting again from zero
      if (this.loudSince === 0 || now - this.lastLoudAt > 120) this.loudSince = now;
      this.lastLoudAt = now;
      if (now - this.loudSince >= CUT_IN_MS) this.cutIn();
    } else if (now - this.lastLoudAt > 120) {
      this.loudSince = 0; // a short dip is normal in speech; a longer quiet means it was not you
    }
  }

  // You started talking over the AI: stop its voice right now
  private cutIn() {
    this.loudSince = 0;
    this.player?.interrupt();
    this.clearIdleTimer();

    // If the server is still sending that answer, throw the rest away.
    // (If it already finished, there is nothing to throw away.)
    if (this.turnOpen) this.dropAudio = true;

    this.lastSpeechAt = Date.now();
    this.waitingForAnswer = true;
    this.setPhase("listening");
    this.callbacks.onTurnEnd(); // the AI's message is over; your next words start a new one
  }

  // ---- the voice ----

  private onPlayerIdle() {
    // The voice paused. Wait a moment: the next piece may be about to arrive.
    this.clearIdleTimer();
    this.idleTimer = setTimeout(() => {
      if (!this.ended && this.phase === "speaking" && !this.player?.isPlaying()) {
        this.setPhase("listening");
      }
    }, IDLE_DELAY_MS);
  }

  private clearIdleTimer() {
    if (this.idleTimer) clearTimeout(this.idleTimer);
    this.idleTimer = null;
  }

  // ---- what the indicator shows ----

  private tick() {
    const now = Date.now();

    // You finished a sentence and there is no answer yet: "Thinking"
    if (
      this.phase === "listening" &&
      this.waitingForAnswer &&
      !this.muted &&
      now - this.lastSpeechAt > THINKING_AFTER_MS
    ) {
      this.thinkingSince = now;
      this.setPhase("thinking");
    }

    // Do not stay on "Thinking" forever (for example after a cough)
    if (this.phase === "thinking" && now - this.thinkingSince > THINKING_MAX_MS) {
      this.waitingForAnswer = false;
      this.setPhase("listening");
    }
  }

  // ---- controls ----

  setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      this.micLevel = 0;
      this.waitingForAnswer = false;
      if (this.phase === "thinking") this.setPhase("listening");
    }
  }

  // How loud things are right now, 0 to 1 (the indicator pulses with it)
  getLevel(): number {
    const raw = this.phase === "speaking" ? (this.player?.getLevel() ?? 0) : this.micLevel;
    return Math.min(1, raw * 5);
  }

  // You ended the call
  end() {
    if (this.ended) return;
    this.finish();
  }

  private finish(error?: string) {
    if (this.ended) return;
    this.ended = true;

    if (this.tickTimer) clearInterval(this.tickTimer);
    this.tickTimer = null;
    this.clearIdleTimer();

    this.mic?.stop(); // turns the microphone light off
    this.player?.close();
    const conn = this.conn;
    this.conn = null;
    try {
      conn?.close();
    } catch {
      // already closed
    }

    this.setStatus("idle");
    this.callbacks.onEnded(error);
  }

  private setStatus(status: LiveStatus) {
    if (this.status === status) return;
    this.status = status;
    this.callbacks.onStatus(status);
  }

  private setPhase(phase: LivePhase) {
    if (this.phase === phase) return;
    this.phase = phase;
    this.callbacks.onPhase(phase);
  }
}
