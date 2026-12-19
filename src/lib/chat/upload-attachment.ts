import type { FileKind } from "./attachments";

export interface UploadResult {
  kind: FileKind;
  mimeType: string;
  fileUri?: string; // images, PDF, audio, video, Office: the file is stored at Google
  fileId?: string; // the ChatFile row (Cloudinary) — permanent copy, see lib/storage
  text?: string; // text and code files: the content
}

// Sends one file to /api/upload (the browser never talks to Google directly: the key stays on the server)
export async function uploadAttachment(file: File, signal?: AbortSignal): Promise<UploadResult> {
  const form = new FormData();
  form.append("file", file);

  const res = await fetch("/api/upload", { method: "POST", body: form, signal });
  const raw = await res.text();

  let data: { error?: string } | null = null;
  try {
    data = JSON.parse(raw);
  } catch {}

  if (!res.ok) {
    const reason = data?.error ?? (raw.slice(0, 200) || `error ${res.status} ${res.statusText}`);
    throw new Error(`Could not upload "${file.name}": ${reason}`);
  }
  return data as unknown as UploadResult;
}
