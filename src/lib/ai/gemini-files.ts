// Uploads a file to Google (the Gemini Files API) and gives back its address.
// The model reads the file from that address. The same address can be used in
// the next messages of the chat, so a file is uploaded only once.
// Google keeps the file for 48 hours, and it is free.

const BASE = "https://generativelanguage.googleapis.com";

export const GEMINI_FILE_PREFIX = `${BASE}/`;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function readError(res: Response, step: string): Promise<string> {
  try {
    const data = await res.json();
    return data?.error?.message ?? `${step} failed (${res.status})`;
  } catch {
    return `${step} failed (${res.status})`;
  }
}

export async function uploadToGemini(
  file: File,
  mimeType: string,
  signal?: AbortSignal,
): Promise<{ fileUri: string; mimeType: string }> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is missing.");

  const bytes = await file.arrayBuffer();

  // Step 1: tell Google a file is coming. It answers with an address to send the bytes to.
  const start = await fetch(`${BASE}/upload/v1beta/files?key=${key}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Upload-Protocol": "resumable",
      "X-Goog-Upload-Command": "start",
      "X-Goog-Upload-Header-Content-Length": String(bytes.byteLength),
      "X-Goog-Upload-Header-Content-Type": mimeType,
    },
    body: JSON.stringify({ file: { display_name: file.name } }),
    signal,
  });
  if (!start.ok) throw new Error(await readError(start, "Upload"));

  const uploadUrl = start.headers.get("x-goog-upload-url");
  if (!uploadUrl) throw new Error("Upload failed: Google sent no upload address.");

  // Step 2: send the bytes
  const sent = await fetch(uploadUrl, {
    method: "POST",
    headers: {
      "X-Goog-Upload-Offset": "0",
      "X-Goog-Upload-Command": "upload, finalize",
    },
    body: bytes,
    signal,
  });
  if (!sent.ok) throw new Error(await readError(sent, "Upload"));

  let info = (await sent.json()).file;

  // Videos and audio need a moment to be processed before the model can read them
  for (let tries = 0; info?.state === "PROCESSING" && tries < 30; tries++) {
    await sleep(2000);
    const check = await fetch(`${BASE}/v1beta/${info.name}?key=${key}`, { signal });
    if (!check.ok) throw new Error(await readError(check, "Checking the file"));
    info = await check.json();
  }

  if (!info?.uri) throw new Error("Upload failed: Google did not return the file.");
  if (info.state === "FAILED") throw new Error("Google could not process this file.");
  if (info.state === "PROCESSING")
    throw new Error("Google is still processing this file. Try again in a minute.");

  return { fileUri: info.uri, mimeType: info.mimeType ?? mimeType };
}
