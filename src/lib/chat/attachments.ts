// What kind of file is this? Used by the browser (before sending) and the server (after).

export type FileKind = "image" | "audio" | "video" | "pdf" | "office" | "text";

// Kinds a model must support to read (text files are pasted into the message, so every model can read them)
export type InputKind = Exclude<FileKind, "text">;

const OFFICE_MIME: Record<string, string> = {
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ppt: "application/vnd.ms-powerpoint",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
};

const TEXT_EXTENSIONS = [
  "txt",
  "md",
  "csv",
  "tsv",
  "json",
  "xml",
  "html",
  "css",
  "yaml",
  "yml",
  "toml",
  "ini",
  "log",
  "js",
  "jsx",
  "mjs",
  "ts",
  "tsx",
  "py",
  "java",
  "c",
  "cpp",
  "h",
  "cs",
  "go",
  "rs",
  "rb",
  "php",
  "swift",
  "kt",
  "sql",
  "sh",
];

// The recording made by the mic button gets this name. When it is sent
// without any text, the model is told to answer what was said.
export const VOICE_MESSAGE_NAME = "voice-message.wav";

export function isVoiceMessage(name: string): boolean {
  return name === VOICE_MESSAGE_NAME;
}

// How each kind is called in messages shown to the user
export const FILE_KIND_LABELS: Record<FileKind, string> = {
  image: "images",
  audio: "audio files",
  video: "videos",
  pdf: "PDF files",
  office: "Word, Excel and PowerPoint files",
  text: "text files",
};

function extensionOf(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot < 0 ? "" : name.slice(dot + 1).toLowerCase();
}

// null = a kind of file we cannot read
export function getFileKind(name: string, type: string): FileKind | null {
  const ext = extensionOf(name);

  // The extension comes first: browsers call a ".ts" code file "video/mp2t"
  if (ext in OFFICE_MIME) return "office";
  if (TEXT_EXTENSIONS.includes(ext)) return "text";
  if (ext === "pdf" || type === "application/pdf") return "pdf";

  if (type.startsWith("image/")) return "image";
  if (type.startsWith("audio/")) return "audio";
  if (type.startsWith("video/")) return "video";
  if (type.startsWith("text/") || type === "application/json") return "text";

  return null;
}

// Browsers often leave the type empty for Office files, so we fill it in
export function mimeTypeFor(name: string, type: string): string {
  const ext = extensionOf(name);
  if (ext in OFFICE_MIME) return OFFICE_MIME[ext];
  if (ext === "pdf") return "application/pdf";
  return type || "application/octet-stream";
}
