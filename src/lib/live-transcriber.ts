// Shows the words while you speak (the mic button).
// The microphone sound is streamed to Gemini and the words come back piece by piece.
// If this cannot work (no connection, model missing), the caller falls back to writing
// the words after the recording has ended.
//
// Like LiveSession, it only needs a connection function, so it can be tested without a browser.

import { Modality, type LiveConnectConfig, type LiveServerMessage } from "@google/genai";
import { tryInOrder } from "@/lib/model-fallback";
import type { ConnectOptions, LiveConnection } from "@/lib/live-session";
import type { StreamModel } from "@/lib/data/voice-models";

export interface TranscriberDeps {
  getToken: () => Promise<string>;
  connect: (options: ConnectOptions) => Promise<LiveConnection>;
}

const CONNECT_TIMEOUT_MS = 10000;
const MAX_QUEUED_PIECES = 150; // sound recorded before the connection is ready is kept (15 seconds at most)
const MIN_WAIT_MS = 500; // after you stop: wait at least this long for the last words...
const QUIET_MS = 800; // ...until no new words came for this long...
const MAX_WAIT_MS = 3000; // ...but never longer than this

// "This model is not available" (so the second try with simpler settings is pointless)
const MODEL_LEVEL_ERROR = /not found|404|permission|403|quota|429|exhausted|unavailable|503/i;

// A live conversation model is only listened to: it should not answer
const SILENT =
  "You are a silent transcriber. Only listen to the user. Never answer and never speak. " +
  "Do not say anything at all.";

// Getting the token failed: every model would fail the same way
class TokenFailure extends Error {}

interface Attempt {
  model: StreamModel;
  mode: "text-with-words" | "text-basic" | "audio-silent";
}

export class LiveTranscriber {
  private conn: LiveConnection | null = null;
  private ready = false;
  private failed = false; // no model worked
  private closed = false; // finished or cancelled
  private dead = false; // the connection dropped while we were using it
  private queue: string[] = [];
  private current: StreamModel | null = null;
  private badModels = new Set<string>();

  private text = "";
  private source: "input" | "parts" | null = null; // where the words come from (the first kind that shows up wins)
  private gap = false; // a turn ended: the next words start with a space
  private lastTextAt = 0;

  constructor(
    private models: readonly StreamModel[],
    private deps: TranscriberDeps,
    private onText: (text: string) => void, // all the words so far
  ) {}

  // Starts connecting. true = words will come. false = it did not work (use the fallback).
  async connect(): Promise<boolean> {
    try {
      const { result: conn, used } = await tryInOrder(
        this.buildAttempts(),
        (attempt) => this.tryOnce(attempt),
        (err) => !this.closed && !(err instanceof TokenFailure),
      );

      if (this.closed) {
        conn.close();
        return false;
      }

      this.conn = conn;
      this.current = used.model;
      this.ready = true;

      // The sound recorded while we were connecting goes first
      for (const piece of this.queue) conn.sendAudio(piece);
      this.queue = [];
      return true;
    } catch {
      this.failed = true;
      this.queue = [];
      return false;
    }
  }

  // The dedicated model gets two tries (with and without the "words" setting). A live model one.
  private buildAttempts(): Attempt[] {
    return this.models.flatMap((model): Attempt[] =>
      model.dedicated
        ? [
            { model, mode: "text-with-words" },
            { model, mode: "text-basic" },
          ]
        : [{ model, mode: "audio-silent" }],
    );
  }

  private configFor(attempt: Attempt): LiveConnectConfig {
    if (attempt.mode === "text-with-words") {
      return { responseModalities: [Modality.TEXT], inputAudioTranscription: {} };
    }
    if (attempt.mode === "text-basic") return { responseModalities: [Modality.TEXT] };
    return {
      responseModalities: [Modality.AUDIO],
      inputAudioTranscription: {},
      systemInstruction: SILENT,
    };
  }

  private async tryOnce(attempt: Attempt): Promise<LiveConnection> {
    const { model } = attempt;
    if (attempt.mode === "text-basic" && this.badModels.has(model.id)) {
      throw new Error(`${model.label} is not available.`);
    }

    let token: string;
    try {
      token = await this.deps.getToken();
    } catch (err) {
      throw new TokenFailure(err instanceof Error ? err.message : "Could not get a token.");
    }

    let setupDone!: () => void;
    let setupFailed!: (error: Error) => void;
    const ready = new Promise<void>((resolve, reject) => {
      setupDone = resolve;
      setupFailed = reject;
    });
    ready.catch(() => {}); // read below; this only stops a console warning

    const timer = setTimeout(
      () => setupFailed(new Error("The connection timed out.")),
      CONNECT_TIMEOUT_MS,
    );
    let isReady = false;
    let conn: LiveConnection | undefined;

    try {
      conn = await this.deps.connect({
        model: model.model,
        token,
        config: this.configFor(attempt),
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
          else if (this.conn === conn) this.dead = true;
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
      if (attempt.mode !== "text-basic" && MODEL_LEVEL_ERROR.test(message))
        this.badModels.add(model.id);
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }

  // ---- words coming in ----

  private handleMessage(message: LiveServerMessage) {
    const content = message.serverContent;
    if (!content) return;

    // "The words you said" (what live models send)
    if (content.inputTranscription?.text) this.addWords("input", content.inputTranscription.text);

    // The dedicated transcribing model may send the words as plain text instead
    if (this.current?.dedicated) {
      for (const part of content.modelTurn?.parts ?? []) {
        if (part.text && !part.thought) this.addWords("parts", part.text);
      }
    }

    if (content.turnComplete || content.generationComplete) this.gap = true;
  }

  private addWords(source: "input" | "parts", piece: string) {
    if (this.source === null) this.source = source;
    if (this.source !== source) return; // the same words must not be counted twice

    if (this.gap && this.text && !/\s$/.test(this.text) && !/^\s/.test(piece)) this.text += " ";
    this.gap = false;

    this.text += piece;
    this.lastTextAt = Date.now();
    this.onText(this.text.trim());
  }

  // ---- sound going out ----

  sendAudio(base64: string) {
    if (this.closed || this.failed || this.dead) return;

    if (this.ready && this.conn) {
      try {
        this.conn.sendAudio(base64);
      } catch {
        this.dead = true;
      }
    } else if (this.queue.length < MAX_QUEUED_PIECES) {
      this.queue.push(base64); // not connected yet: keep it
    }
  }

  // You stopped speaking. Waits for the last words, then closes.
  // complete = false means the words cannot be trusted (it never worked, or the connection broke):
  // write them from the recording instead.
  async finish(): Promise<{ text: string; complete: boolean }> {
    if (this.closed) return { text: "", complete: false };

    if (!this.ready || this.dead) {
      const text = this.text.trim();
      this.cancel();
      return { text, complete: false };
    }

    try {
      this.conn?.endAudio?.();
    } catch {
      // closing anyway
    }

    // Wait until no new words came for a moment
    const startedAt = Date.now();
    this.lastTextAt = startedAt;
    await new Promise<void>((resolve) => {
      const check = () => {
        const now = Date.now();
        const quiet = now - this.lastTextAt >= QUIET_MS;
        if (
          (now - startedAt >= MIN_WAIT_MS && quiet) ||
          now - startedAt >= MAX_WAIT_MS ||
          this.dead
        )
          resolve();
        else setTimeout(check, 100);
      };
      check();
    });

    const text = this.text.trim();
    const complete = !this.dead;
    this.cancel();
    return { text, complete };
  }

  // Throw everything away and close
  cancel() {
    this.closed = true;
    this.ready = false;
    this.queue = [];
    const conn = this.conn;
    this.conn = null;
    try {
      conn?.close();
    } catch {
      // already closed
    }
  }
}
