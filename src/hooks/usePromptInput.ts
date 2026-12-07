import { useState, useRef, useEffect, ChangeEvent, KeyboardEvent } from "react";

export interface AttachedFile {
  id: string;
  file: File;
  previewUrl?: string; // only set for images
}

interface UsePromptInputOptions {
  onSubmit: (value: string, files: File[]) => void;
  maxFiles?: number;
  maxFileSizeMB?: number;
  disabled?: boolean; // true while a reply is being written: Enter does nothing
}

export function usePromptInput({
  onSubmit,
  maxFiles = 5,
  maxFileSizeMB = 10,
  disabled = false,
}: UsePromptInputOptions) {
  const [value, setValue] = useState("");
  const [attachments, setAttachments] = useState<AttachedFile[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isMultiline, setIsMultiline] = useState(false);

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

  // ---- Text input ----

  const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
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

    const trimmed = value.trim();
    if (!trimmed && attachments.length === 0) return;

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
    attachments,
    error,
    isExpanded,
    // refs (UI needs these to attach to elements)
    textareaRef,
    fileInputRef,
    // handlers
    handleChange,
    handleKeyDown,
    handleFileButtonClick,
    handleFileChange,
    removeAttachment,
    handleDrop,
    handleDragOver,
    handleSubmit,
  };
}
