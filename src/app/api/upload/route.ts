import { getFileKind, mimeTypeFor } from "@/lib/attachments";
import { uploadToGemini } from "@/lib/gemini-files";
import { MAX_ATTACHMENT_MB, MAX_TEXT_FILE_CHARS } from "@/lib/constants";

// Videos can take a while to be processed by Google
export const maxDuration = 60;

// The browser uploads ONE file here before sending a message.
//  - text and code files: we read them and send the text back
//  - everything else (images, PDF, audio, video, Office): we upload it to Google
//    and send back its address
export async function POST(req: Request) {
  let file: File;
  try {
    const form = await req.formData();
    const sent = form.get("file");
    if (!(sent instanceof File)) throw new Error("no file");
    file = sent;
  } catch {
    return Response.json({ error: "No file was received." }, { status: 400 });
  }

  if (file.size > MAX_ATTACHMENT_MB * 1024 * 1024) {
    return Response.json(
      { error: `The file is larger than ${MAX_ATTACHMENT_MB}MB.` },
      { status: 413 },
    );
  }

  const kind = getFileKind(file.name, file.type);
  if (!kind) {
    return Response.json({ error: "This kind of file cannot be read." }, { status: 415 });
  }

  const mimeType = mimeTypeFor(file.name, file.type);

  try {
    if (kind === "text") {
      const text = await file.text();
      if (text.includes("\u0000")) {
        return Response.json({ error: "This does not look like a text file." }, { status: 415 });
      }
      const tooLong = text.length > MAX_TEXT_FILE_CHARS;
      return Response.json({
        kind,
        mimeType,
        text: tooLong
          ? `${text.slice(0, MAX_TEXT_FILE_CHARS)}\n\n[The file is longer. Only the first ${MAX_TEXT_FILE_CHARS} characters are shown.]`
          : text,
      });
    }

    const uploaded = await uploadToGemini(file, mimeType, req.signal);
    return Response.json({ kind, mimeType: uploaded.mimeType, fileUri: uploaded.fileUri });
  } catch (err) {
    const message = err instanceof Error ? err.message : "The upload failed.";
    return Response.json({ error: message }, { status: 502 });
  }
}
