import { useState, useRef, useEffect, ChangeEvent, KeyboardEvent } from "react";
import { filterCommands, type CommandId } from "@/lib/commands";
import { parseBuildCommand } from "@/lib/build-command";
import { parseResearchCommand } from "@/lib/research-command";
import { detectKind, KIND_LABELS } from "@/lib/kind";
import { findFileProblem } from "@/lib/file-check";
import { MAX_ATTACHMENTS, MAX_ATTACHMENT_MB } from "@/lib/constants";
import { transcribeFile } from "@/lib/transcribe-client";
import type { ModelId } from "@/lib/data/models";

export interface AttachedFile {
  id: string;
  file: File;
  previewUrl?: string; // only set for images
}

interface UsePromptInputOptions {
  onSubmit: (value: string, files: File[]) => void;
  chatModelId: ModelId; // the files must be readable by this model
  maxFiles?: number;
  maxFileSizeMB?: number;
  disabled?: boolean; // true while a reply is being written: Enter does nothing
  liveSandbox?: boolean; // the "Go live" switch in the "/" menu
  onLiveSandboxChange?: (next: boolean) => void;
}

export function usePromptInput({
  onSubmit,
  chatModelId,
  maxFiles = MAX_ATTACHMENTS,
  maxFileSizeMB = MAX_ATTACHMENT_MB,
  disabled = false,
  liveSandbox = false,
  onLiveSandboxChange,
}: UsePromptInputOptions) {
  const [value, setValue] = useState("");
  // The "/" menu. While it is open the box shows the filter text, not the message.
  const [menuOpen, setMenuOpen] = useState(false);
  const [filter, setFilter] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [attachments, setAttachments] = useState<AttachedFile[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isMultiline, setIsMultiline] = useState(false);
  const [transcribingId, setTranscribingId] = useState<string | null>(null); // audio file being turned into text

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  // Height of the textarea with a single empty line — captured once, used
  // as the baseline to detect when the text has wrapped to a 2nd line.
  const singleLineHeightRef = useRef<number | null>(null);

  useEffect(() => {
    if (textareaRef.current && singleLineHeightRef.current === null) {
      singleLineHeightRef.current = textareaRef.current.scrollHeight;
    }
  }, []);

  // True once there's more than one line of text, or any attachment —
  // this is what flips the UI from "everything on one row" to
  // "textarea/attachments on their own full-width row, icons on the row below".
  const isExpanded = isMultiline || attachments.length > 0;

  // The two layouts are different elements, so the textarea is created again
  // when we switch. Put the cursor back at the end so typing is not interrupted.
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
  }, [isExpanded]);

  // ---- "/" menu ----

  const commands = menuOpen ? filterCommands(filter) : [];

  const closeMenu = () => {
    setMenuOpen(false);
    setFilter("");
    setActiveIndex(0);
  };

  const activateCommand = (id: CommandId) => {
    if (id === "live") {
      // The switch flips and the menu stays open
      onLiveSandboxChange?.(!liveSandbox);
      return;
    }
    closeMenu();
    if (id === "files") {
      fileInputRef.current?.click();
    } else if (id === "research") {
      setValue("/research ");
      textareaRef.current?.focus();
    } else {
      setValue("/build ");
      textareaRef.current?.focus();
    }
  };

  // "/build make a todo app": show a badge, and the stack when the text names one
  const buildCommand = menuOpen ? null : parseBuildCommand(value);
  let buildBadge: string | null = null;
  if (buildCommand?.isBuild) {
    const kind = detectKind(buildCommand.prompt);
    buildBadge = kind ? `Build: ${KIND_LABELS[kind]}` : "Build";
  }

  // "/research RAG evaluation methods": show a badge
  const researchCommand = menuOpen ? null : parseResearchCommand(value);
  const researchBadge = researchCommand?.isResearch ?? false;

  // Can the chosen model read the attached files? (null = yes)
  const fileProblem = findFileProblem(
    attachments.map((a) => ({ name: a.file.name, type: a.file.type })),
    chatModelId,
    (buildCommand?.isBuild ?? false) || researchBadge,
  );

  // ---- Text input ----

  const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    if (menuOpen) {
      setFilter(e.target.value.replace(/\n/g, ""));
      setActiveIndex(0);
      return;
    }
    // A "/" typed into an empty box opens the menu
    if (e.target.value === "/" && value === "") {
      setMenuOpen(true);
      setFilter("");
      setActiveIndex(0);
      return;
    }

    setValue(e.target.value);

    const el = textareaRef.current;
    if (el) {
      el.style.height = "auto";
      el.style.height = `${el.scrollHeight}px`;

      // Once expanded, stay expanded until the box is empty again.
      // (The expanded box is wider, so the same text would fit on one line
      // and the layout would flip back and forth.)
      const baseline = singleLineHeightRef.current ?? el.scrollHeight;
      const wrapped = el.scrollHeight > baseline + 4;
      setIsMultiline((prev) => (e.target.value === "" ? false : prev || wrapped));
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (menuOpen) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (commands.length === 0) return;
        const step = e.key === "ArrowDown" ? 1 : -1;
        setActiveIndex((i) => (i + step + commands.length) % commands.length);
      } else if (e.key === "Enter") {
        e.preventDefault();
        const command = commands[activeIndex];
        if (command) activateCommand(command.id);
      } else if (e.key === "Escape" || (e.key === "Backspace" && filter === "")) {
        e.preventDefault();
        closeMenu();
      }
      return;
    }

    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  // ---- File handling ----

  const addFiles = (files: File[]) => {
    setError(null);

    if (attachments.length + files.length > maxFiles) {
      setError(`You can attach up to ${maxFiles} files.`);
      return;
    }

    const validFiles: AttachedFile[] = [];

    for (const file of files) {
      if (file.size > maxFileSizeMB * 1024 * 1024) {
        setError(`"${file.name}" is larger than ${maxFileSizeMB}MB.`);
        continue;
      }

      const isImage = file.type.startsWith("image/");
      validFiles.push({
        id: `${file.name}-${file.size}-${Date.now()}-${Math.random()}`,
        file,
        previewUrl: isImage ? URL.createObjectURL(file) : undefined,
      });
    }

    setAttachments((prev) => [...prev, ...validFiles]);
  };

  const handleFileButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []);
    addFiles(selected);
    e.target.value = ""; // allow re-selecting the same file
  };

  const removeAttachment = (id: string) => {
    setAttachments((prev) => {
      const target = prev.find((a) => a.id === id);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((a) => a.id !== id);
    });
  };

  // "Transcribe" on an audio file: the file is replaced by what is said in it, as text in the box
  const transcribeAttachment = async (id: string) => {
    const target = attachments.find((a) => a.id === id);
    if (!target) return;

    setError(null);
    setTranscribingId(id);
    try {
      const text = (await transcribeFile(target.file)).trim();
      if (!text) throw new Error("I could not make out any words in this audio.");

      removeAttachment(id);
      setValue((prev) => (prev.trim() ? `${prev.trim()}\n\n${text}` : text));
      if (text.length > 60 || text.includes("\n")) setIsMultiline(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Transcription failed.");
    } finally {
      setTranscribingId(null);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const dropped = Array.from(e.dataTransfer.files ?? []);
    if (dropped.length) addFiles(dropped);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  // ---- Submit ----

  const handleSubmit = () => {
    if (disabled) return;

    if (menuOpen) return;

    const trimmed = value.trim();
    if (!trimmed && attachments.length === 0) return;

    // The model cannot read a file: the message under the box says why
    if (fileProblem) return;

    // "/build" alone has nothing to build
    if (buildCommand?.isBuild && !buildCommand.prompt) {
      setError("Add a description after /build, for example: /build a pricing page.");
      return;
    }

    // "/research" alone has nothing to search for
    if (researchCommand?.isResearch && !researchCommand.query) {
      setError("Add what to search for, for example: /research RAG evaluation methods.");
      return;
    }

    onSubmit(
      trimmed,
      attachments.map((a) => a.file),
    );

    setValue("");
    attachments.forEach((a) => {
      if (a.previewUrl) URL.revokeObjectURL(a.previewUrl);
    });
    setAttachments([]);
    setError(null);
    setIsMultiline(false);

    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  return {
    // state
    value,
    inputValue: menuOpen ? filter : value, // what the textarea shows
    menuOpen,
    commands,
    activeIndex,
    buildBadge,
    researchBadge,
    attachments,
    error,
    fileProblem,
    isExpanded,
    // refs (UI needs these to attach to elements)
    textareaRef,
    fileInputRef,
    // handlers
    handleChange,
    handleKeyDown,
    handleBlur: closeMenu,
    setActiveIndex,
    activateCommand,
    handleFileButtonClick,
    handleFileChange,
    removeAttachment,
    transcribingId,
    transcribeAttachment,
    handleDrop,
    handleDragOver,
    handleSubmit,
  };
}
