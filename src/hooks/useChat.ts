import { useEffect, useRef, useState } from "react";
import type { ChatMessage, ChatAttachment } from "@/lib/types";
import { useTRPC } from "@/trpc/client";
import { useQueryClient } from "@tanstack/react-query";
import { DEFAULT_CHAT_MODEL_ID, DEFAULT_CODING_MODEL_ID, ModelId } from "@/lib/models";
import {
  readChatEvents,
  uploadAttachment,
  isVoiceMessage,
  parseResearchCommand,
  makeTitle,
} from "@/lib/chat";
import { GIVE_UP_AFTER_MS, LIVE_GIVE_UP_AFTER_MS, POLL_EVERY_MS } from "@/lib/constants";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// The reply that is being written right now (used by the stop button)
interface CurrentReply {
  replyId: string;
  runId?: string; // set when the message turns out to be a build
  title?: string; // the name of the app (used for its artifact)
  stopped: boolean;
  controller: AbortController; // cancels the streaming request
}

// Reveals streamed text a little at a time so it reads smoothly instead of
// arriving in big bursts. It speeds up when it falls behind, so it never lags.
function createPacer(onShow: (text: string) => void) {
  let target = "";
  let shown = 0;
  let raf = 0;
  let waiting: (() => void) | null = null;

  const tick = () => {
    raf = 0;
    const backlog = target.length - shown;
    if (backlog <= 0) {
      waiting?.();
      waiting = null;
      return;
    }
    shown += Math.max(1, Math.ceil(backlog / 25));
    onShow(target.slice(0, shown));
    raf = requestAnimationFrame(tick);
  };

  return {
    push(text: string) {
      target += text;
      if (!raf) raf = requestAnimationFrame(tick);
    },
    // Resolves once everything received has been shown
    drain() {
      if (shown >= target.length) return Promise.resolve();
      return new Promise<void>((resolve) => (waiting = resolve));
    },
    // Stop now; returns what has been shown so far
    cancel() {
      cancelAnimationFrame(raf);
      raf = 0;
      waiting?.();
      waiting = null;
      return target.slice(0, shown);
    },
  };
}

function filesToAttachments(files: File[]): ChatAttachment[] {
  return files.map((file) => ({
    id: `${file.name}-${file.size}-${Date.now()}-${Math.random()}`,
    name: file.name,
    type: file.type,
    previewUrl: file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined,
    audioUrl: isVoiceMessage(file.name) ? URL.createObjectURL(file) : undefined, // so the chat can play it
    uploadStatus: "uploading" as const, // uploaded as soon as the message is sent
  }));
}

// Uploaded already? (images, PDFs... have an address, text files have their text)
const isUploaded = (a: ChatAttachment) => a.fileUri !== undefined || a.text !== undefined;

const FILE_LIFETIME_MS = 47 * 60 * 60 * 1000;

// What the server needs to know about the files of a message
function attachmentsForServer(attachments: ChatAttachment[] = []) {
  return attachments.flatMap((a) => {
    if (!a.kind || !isUploaded(a)) return [];
    // A Google address older than ~47 hours no longer works: leave that file out
    const expired = a.fileUri && a.uploadedAt && Date.now() - a.uploadedAt > FILE_LIFETIME_MS;
    if (expired) return [];
    return [
      {
        name: a.name,
        mimeType: a.type,
        kind: a.kind,
        fileUri: a.fileUri,
        fileId: a.fileId,
        text: a.text,
      },
    ];
  });
}

export function useChat({
  chatId,
  initialMessages,
}: {
  chatId: string;
  initialMessages: ChatMessage[];
}) {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  // Two choices: one for normal conversation, one for /build (the user picks both)
  const [chatModelId, setChatModelId] = useState<ModelId>(DEFAULT_CHAT_MODEL_ID);
  const [codingModelId, setCodingModelId] = useState<ModelId>(DEFAULT_CODING_MODEL_ID);
  const currentRef = useRef<CurrentReply | null>(null);
  const followingLiveRef = useRef(new Set<string>()); // runs whose "go live" we are already watching
  const filesRef = useRef(new Map<string, File>()); // the real files, in case an upload has to be tried again

  // For artifact
  const [openId, setOpenId] = useState<string | null>(null);
  const [openFile, setOpenFile] = useState<string | null>(null);

  const isResponding = messages.some((m) => m.status === "working");
  const openArtifact = messages.find((m) => m.id === openId)?.artifact ?? null;

  // Header > Files > click a generated file
  const openRunFile = (runId: string, path: string) => {
    const message = messages.find((m) => m.artifact?.runId === runId);
    if (!message) return;
    setOpenFile(path);
    setOpenId(message.id);
  };

  const updateMessage = (id: string, changes: Partial<ChatMessage>) => {
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, ...changes } : m)));
  };

  // Shows a build as stopped (steps that were running are marked as stopped too)
  const markBuildStopped = (id: string) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === id
          ? {
              ...m,
              status: "error",
              stopped: true,
              content: "Stopped.",
              steps: (m.steps ?? []).map((s) =>
                s.status === "running" ? { ...s, status: "error" as const } : s,
              ),
            }
          : m,
      ),
    );
  };

  // Shows a "go live" problem on the artifact
  const setLiveError = (messageId: string, message: string) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === messageId && m.artifact
          ? { ...m, artifact: { ...m.artifact, liveStatus: "error", liveError: message } }
          : m,
      ),
    );
  };

  // Phase 2: after the build is done, keep asking while the app is going live
  // (installing, building, fixing errors, starting the server).
  const followLive = async (messageId: string, runId: string) => {
    if (followingLiveRef.current.has(runId)) return; // already watching this run
    followingLiveRef.current.add(runId);

    try {
      const startedAt = Date.now();
      while (Date.now() - startedAt < LIVE_GIVE_UP_AFTER_MS) {
        await sleep(POLL_EVERY_MS);
        const run = await queryClient.fetchQuery(
          trpc.chat.getRun.queryOptions({ runId }, { staleTime: 0 }),
        );

        setMessages((prev) =>
          prev.map((m) =>
            m.id === messageId && m.artifact
              ? {
                  ...m,
                  steps: run.steps,
                  artifact: {
                    ...m.artifact,
                    files: run.files,
                    liveStatus: run.liveStatus,
                    liveUrl: run.liveUrl,
                    liveError: run.liveError,
                    liveSteps: run.liveSteps,
                  },
                }
              : m,
          ),
        );

        if (run.liveStatus !== "running") return;
      }

      // The server never finished. Show an error with a "Try again" button instead of "running" forever.
      setLiveError(messageId, "Going live is taking too long. Please try again.");
    } catch {
      setLiveError(messageId, "Lost the connection while going live. Please try again.");
    } finally {
      followingLiveRef.current.delete(runId);
    }
  };

  // The artifact (code, preview, zip) for a run. An incomplete build has one too, with the files saved so far.
  const artifactFrom = (
    runId: string,
    title: string,
    run: Awaited<ReturnType<typeof fetchRun>>,
  ): NonNullable<ChatMessage["artifact"]> => ({
    runId,
    kind: run.kind,
    title,
    files: run.files,
    liveStatus: run.liveStatus,
    liveUrl: run.liveUrl,
    liveError: run.liveError,
    liveSteps: run.liveSteps,
    canManage: run.canManage,
    incomplete: run.status === "incomplete",
    canContinue: run.canContinue,
    progress: run.plan ? { done: run.plan.done, total: run.plan.total } : null,
  });

  const fetchRun = (runId: string) =>
    queryClient.fetchQuery(trpc.chat.getRun.queryOptions({ runId }, { staleTime: 0 }));

  // The server saved the chat: update the sidebar list and the header title
  const refreshChatLists = () => {
    queryClient.invalidateQueries(trpc.chat.list.queryFilter());
    queryClient.invalidateQueries(trpc.chat.meta.queryFilter({ chatId }));
  };

  // A stopped or failed build whose files are saved: show what exists and offer "Continue building"
  const showIncomplete = (
    replyId: string,
    runId: string,
    title: string,
    run: Awaited<ReturnType<typeof fetchRun>>,
  ) => {
    const stopped = run.error === "Stopped";
    updateMessage(replyId, {
      status: "incomplete",
      stopped,
      content: stopped ? "Stopped." : run.error || "The build stopped before it finished.",
      steps: run.steps,
      plan: run.plan ?? undefined,
      projectKind: run.kind,
      artifact: artifactFrom(runId, title, run),
    });
  };

  // Build: the agent runs in the background, so we keep asking how it is going
  const waitForBuild = async (current: CurrentReply, runId: string, title: string) => {
    const replyId = current.replyId;
    const startedAt = Date.now();

    while (Date.now() - startedAt < GIVE_UP_AFTER_MS) {
      await sleep(POLL_EVERY_MS);
      if (current.stopped) return; // the stop button already updated the message

      const run = await fetchRun(runId);
      if (current.stopped) return;

      if (run.status === "done") {
        updateMessage(replyId, {
          status: "done",
          stopped: false,
          content: run.summary || "Your app is ready.",
          steps: run.steps,
          plan: run.plan ?? undefined,
          projectKind: run.kind,
          buildSeconds: run.seconds ?? undefined,
          artifact: artifactFrom(runId, title, run),
        });
        setOpenFile(null);
        setOpenId(replyId);
        // "Live sandbox" is on: the server already started going live, so keep watching it
        if (run.liveStatus === "running") void followLive(replyId, runId);
        return;
      }

      // Stopped or failed, but the files so far are saved: it can be continued
      if (run.status === "incomplete") {
        showIncomplete(replyId, runId, title, run);
        return;
      }

      if (run.status === "error") {
        updateMessage(replyId, {
          status: "error",
          content: run.error || "The agent ran into an error.",
          steps: run.steps,
          plan: run.plan ?? undefined,
        });
        return;
      }

      // Still running: show the newest steps and how far the plan is
      updateMessage(replyId, {
        steps: run.steps,
        plan: run.plan ?? undefined,
        projectKind: run.kind,
      });
    }

    updateMessage(replyId, {
      status: "error",
      content: "This is taking too long. Please try again.",
    });
  };

  // A build that was still running when this page opened (a refresh, or coming back to the chat)
  const resumedRef = useRef(false); // React dev mode runs effects twice: this keeps it to one polling loop
  useEffect(() => {
    if (resumedRef.current) return;
    resumedRef.current = true;

    for (const m of initialMessages) {
      if (m.kind !== "build" || m.status !== "working" || !m.runId) continue;
      const title = (m as { title?: string }).title ?? "App";
      const current: CurrentReply = {
        replyId: m.id,
        runId: m.runId,
        title,
        stopped: false,
        controller: new AbortController(),
      };
      currentRef.current = current;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      void waitForBuild(current, m.runId, title);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only once, when the chat opens
  }, []);

  // [Run in sandbox] and [Try again]: ask the server to start going live.
  // The server checks that this run is yours and that it is not already going live.
  const runLive = async (messageId: string) => {
    const message = messages.find((m) => m.id === messageId);
    const artifact = message?.artifact;
    if (!artifact || artifact.liveStatus === "running") return;

    setMessages((prev) =>
      prev.map((m) =>
        m.id === messageId && m.artifact
          ? {
              ...m,
              artifact: { ...m.artifact, liveStatus: "running", liveError: null, liveSteps: [] },
            }
          : m,
      ),
    );

    try {
      const res = await fetch(`/api/runs/${artifact.runId}/go-live`, { method: "POST" });
      if (!res.ok) throw new Error("Could not start");
      await followLive(messageId, artifact.runId);
    } catch {
      setLiveError(messageId, "Could not start the sandbox. Please try again.");
    }
  };

  // [Continue building]: restart a stopped build from its saved files and its plan.
  // The server checks that the run is yours and starts it only once, even on a double click.
  const continueBuild = async (messageId: string) => {
    const message = messages.find((m) => m.id === messageId);
    const artifact = message?.artifact;
    if (!message || !artifact || message.status !== "incomplete") return;

    // Show it as working again (the plan and the steps stay). It continues with the coding model
    // chosen in the model menu now, which may be a different one than before.
    updateMessage(messageId, {
      status: "working",
      stopped: false,
      content: "",
      modelId: codingModelId,
    });

    const current: CurrentReply = {
      replyId: messageId,
      runId: artifact.runId,
      title: artifact.title,
      stopped: false,
      controller: new AbortController(),
    };
    currentRef.current = current;

    try {
      const res = await fetch(`/api/runs/${artifact.runId}/continue`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ modelId: codingModelId }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? "Could not continue the build.");
      }
      await waitForBuild(current, artifact.runId, artifact.title);
    } catch (err) {
      updateMessage(messageId, {
        status: "incomplete",
        content: err instanceof Error ? err.message : "Could not continue the build.",
      });
    } finally {
      if (currentRef.current === current) currentRef.current = null;
    }
  };

  // [Not now]: hide the question under the artifact (the panel still offers "Run live")
  const dismissLiveQuestion = (messageId: string) =>
    updateMessage(messageId, { liveQuestionHidden: true });

  // ---- Live voice: the words of the conversation are added to the chat as messages ----

  // A new, empty message (its words are added with appendVoiceText)
  const startVoiceMessage = (role: "user" | "assistant"): string => {
    const id = `${Date.now()}-${Math.random()}`;
    const message: ChatMessage =
      role === "user"
        ? { id, role, content: "", createdAt: Date.now() }
        : { id, role, content: "", status: "done", kind: "chat", createdAt: Date.now() };
    setMessages((prev) => [...prev, message]);
    return id;
  };

  const appendVoiceText = (id: string, text: string) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === id ? { ...m, content: m.content ? m.content + text : text.trimStart() } : m,
      ),
    );
  };

  // "base" is the conversation before this message (used by retry)
  // "keep" = files of the message that were already uploaded before (used by retry)
  const sendMessage = async (
    text: string,
    files: File[] = [],
    base: ChatMessage[] = messages,
    keep: ChatAttachment[] = [],
  ) => {
    const newAttachments = filesToAttachments(files);
    files.forEach((file, i) => filesRef.current.set(newAttachments[i].id, file));

    const userMessage: ChatMessage = {
      id: `${Date.now()}-${Math.random()}`,
      role: "user",
      content: text,
      attachments: [
        ...keep.map((a) => (isUploaded(a) ? a : { ...a, uploadStatus: "uploading" as const })),
        ...newAttachments,
      ],
      createdAt: Date.now(),
    };

    // Empty assistant message that fills in as the reply arrives
    const replyId = `${Date.now()}-${Math.random()}`;
    const reply: ChatMessage = {
      id: replyId,
      role: "assistant",
      content: "",
      status: "working",
      modelId: chatModelId, // becomes the coding model if the server turns out to start a build
      createdAt: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage, reply]);

    const startedAt = Date.now();
    const current: CurrentReply = {
      replyId,
      stopped: false,
      controller: new AbortController(),
    };
    currentRef.current = current;

    let thought = "";
    let answer = ""; // everything received from the server
    let thoughtSeconds: number | undefined;
    // What the user sees: answer, revealed gradually
    const pacer = createPacer((text) => updateMessage(replyId, { content: text, thoughtSeconds }));

    try {
      // Upload the files first (images, PDFs, audio... go to Google; text files are read).
      // A file that was uploaded in an earlier message is not uploaded again.
      const uploaded = await Promise.all(
        (userMessage.attachments ?? []).map(async (att) => {
          if (isUploaded(att)) return att;

          const file = filesRef.current.get(att.id);
          if (!file) throw new Error(`"${att.name}" is not available any more. Attach it again.`);

          const result = await uploadAttachment(file, current.controller.signal);
          return {
            ...att,
            type: result.mimeType,
            kind: result.kind,
            fileUri: result.fileUri,
            fileId: result.fileId,
            text: result.text,
            uploadStatus: "ready" as const,
            uploadedAt: Date.now(),
          };
        }),
      );
      userMessage.attachments = uploaded;
      updateMessage(userMessage.id, { attachments: uploaded });

      // Send the whole conversation so the model remembers earlier messages
      // Earlier messages only: /research searches are left out (the model never sees them).
      // The message being sent always goes last, so the list is never empty.
      const history = [
        ...base
          .filter(
            (m) =>
              (m.content || attachmentsForServer(m.attachments).length > 0) &&
              !(m.role === "user" && parseResearchCommand(m.content).isResearch) &&
              m.status !== "working" &&
              m.status !== "error" &&
              m.status !== "incomplete",
          )
          .map((m) => ({
            role: m.role,
            content: m.content,
            attachments: attachmentsForServer(m.attachments),
          })),
        {
          role: userMessage.role,
          content: userMessage.content,
          attachments: attachmentsForServer(userMessage.attachments),
        },
      ];

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: current.controller.signal,
        body: JSON.stringify({
          chatId,
          messages: history,
          modelId: chatModelId,
          codingModelId,
          hasApp: base.some((m) => m.artifact),
          // The newest app in this chat, so the agent can keep building on it
          previousRunId: [...base].reverse().find((m) => m.artifact)?.artifact?.runId,
        }),
      });
      if (!res.ok || !res.body) {
        // The server explains what is wrong (for example "this model cannot read .docx files")
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? "Could not reach the server.");
      }

      // The server sends events one by one while the model is writing
      for await (const event of readChatEvents(res.body)) {
        if (event.type === "error") throw new Error(event.message);

        if (event.type === "mode") {
          if (event.mode === "build") {
            current.runId = event.runId;
            refreshChatLists(); // Before sending
            updateMessage(replyId, { kind: "build", steps: [], modelId: codingModelId });
            current.title = makeTitle(text); // drops the "/build", same as after a reload
            await waitForBuild(current, event.runId, current.title);
            return;
          }
          updateMessage(replyId, { kind: event.mode === "research" ? "research" : "chat" });
        }

        if (event.type === "research") {
          updateMessage(replyId, {
            status: "done",
            research: {
              query: event.query,
              similarTo: event.similarTo,
              results: event.results,
              ms: event.ms,
              cost: event.cost,
            },
          });
          return; // no model answer to wait for
        }

        if (event.type === "search") {
          updateMessage(replyId, { searchQuery: event.query, searchKind: event.kind });
        }

        if (event.type === "sources") {
          updateMessage(replyId, { sources: event.sources });
        }

        if (event.type === "thought") {
          thought += event.text;
          updateMessage(replyId, { thought });
        }

        if (event.type === "text") {
          // The first word of the answer means the thinking is over
          if (!answer && thought) {
            thoughtSeconds = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
          }
          answer += event.text;
          pacer.push(event.text);
        }
      }

      if (!answer) throw new Error("The model sent an empty reply. Please try again.");
      await pacer.drain(); // let the last words finish revealing
      if (current.stopped) throw new Error("stopped");
      updateMessage(replyId, { status: "done" });
    } catch (err) {
      const shownSoFar = pacer.cancel();
      if (current.stopped) {
        // The user pressed stop: keep what was written so far
        updateMessage(replyId, {
          status: "done",
          stopped: true,
          content: shownSoFar || "Stopped.",
          thoughtSeconds:
            thought && !shownSoFar
              ? Math.max(1, Math.round((Date.now() - startedAt) / 1000))
              : thoughtSeconds,
        });
      } else {
        updateMessage(replyId, {
          status: "error",
          content: err instanceof Error ? err.message : "Something went wrong.",
        });
      }

      // Files that did not get uploaded are marked, so "Try again" uploads them again
      setMessages((prev) =>
        prev.map((m) =>
          m.id === userMessage.id
            ? {
                ...m,
                attachments: m.attachments?.map((a) =>
                  a.uploadStatus === "uploading" ? { ...a, uploadStatus: "error" as const } : a,
                ),
              }
            : m,
        ),
      );
    } finally {
      refreshChatLists();
      if (currentRef.current === current) currentRef.current = null;
    }
  };

  // "Find similar" on a result: another /research, using that page
  const findSimilar = (url: string) => {
    if (!isResponding) void sendMessage(`/research similar ${url}`);
  };

  // Stop button: cancels the streaming request, or the build
  const stop = () => {
    const current = currentRef.current;
    if (!current || current.stopped) return;
    current.stopped = true;

    if (current.runId) {
      // Build: tell the server to stop the agent and show it as stopped now.
      // If some files are already saved, the build becomes "incomplete" and can be continued.
      const { runId, replyId } = current;
      const title = current.title ?? "App";
      markBuildStopped(replyId);
      fetch("/api/chat/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ runId }),
      })
        .then(() => fetchRun(runId))
        .then((run) => {
          if (run.status === "incomplete") showIncomplete(replyId, runId, title, run);
        })
        .catch(() => {}); // the message already shows "Stopped"
    }

    current.controller.abort();
  };

  // "Try again": remove the failed reply and send the same question again
  const retry = (messageId: string) => {
    const index = messages.findIndex((m) => m.id === messageId);
    if (index < 1 || messages[index - 1].role !== "user") return;

    const question = messages[index - 1];
    const before = messages.slice(0, index - 1);
    setMessages(before);
    sendMessage(question.content, [], before, question.attachments);
  };

  return {
    messages,
    isResponding,
    sendMessage,
    startVoiceMessage,
    appendVoiceText,
    stop,
    retry,
    chatModelId,
    setChatModelId,
    codingModelId,
    setCodingModelId,
    openId,
    openFile,
    setOpenFile,
    openRunFile,
    openArtifact,
    setOpenId,
    runLive,
    dismissLiveQuestion,
    continueBuild,
    findSimilar,
  };
}
