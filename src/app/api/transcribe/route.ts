import { getFileKind, mimeTypeFor } from "@/lib/chat";
import { transcribeAudio } from "@/lib/ai";
import { MAX_ATTACHMENT_MB } from "@/lib/constants";
import { getOwnerId } from "@/lib/db/owner";

// Long recordings can take a while
export const maxDuration = 60;

// The browser sends ONE audio file here and gets the words back: { text }
export async function POST(req: Request) {
  if (!(await getOwnerId())) {
    return Response.json({ error: "Please log in." }, { status: 401 });
  }

  let file: File;
  try {
    const form = await req.formData();
    const sent = form.get("file");
    if (!(sent instanceof File)) throw new Error("no file");
    file = sent;
  } catch {
    return Response.json({ error: "No audio was received." }, { status: 400 });
  }

  if (file.size > MAX_ATTACHMENT_MB * 1024 * 1024) {
    return Response.json(
      { error: `The audio is larger than ${MAX_ATTACHMENT_MB}MB.` },
      { status: 413 },
    );
  }

  if (getFileKind(file.name, file.type) !== "audio") {
    return Response.json({ error: "Only audio files can be transcribed." }, { status: 415 });
  }

  try {
    const result = await transcribeAudio(
      await file.arrayBuffer(),
      mimeTypeFor(file.name, file.type),
      req.signal,
    );
    return Response.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Transcription failed.";
    return Response.json({ error: message }, { status: 502 });
  }
}
