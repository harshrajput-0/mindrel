import { getFileKind, mimeTypeFor } from "@/lib/chat";
import { uploadToGemini } from "@/lib/ai";
import { uploadToCloudinary } from "@/lib/storage";
import { getOrCreateOwner, prisma } from "@/lib/db";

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

    const { ownerId, setCookie } = await getOrCreateOwner();
    const [uploaded, stored] = await Promise.all([
      uploadToGemini(file, mimeType, req.signal),
      uploadToCloudinary(file, kind),
    ]);

    const chatFile = await prisma.chatFile.create({
      data: {
        ownerId,
        name: file.name,
        mimeType: uploaded.mimeType,
        kind,
        bytes: stored.bytes,
        publicId: stored.publicId,
        resourceType: stored.resourceType,
        format: stored.format,
      },
    });

    // const uploaded = await uploadToGemini(file, mimeType, req.signal);
    const res = Response.json({
      kind,
      mimeType: uploaded.mimeType,
      fileUri: uploaded.fileUri,
      fileId: chatFile.id,
    });

    if (setCookie) res.headers.set("Set-Cookie", setCookie);
    return res;
  } catch (err) {
    const message = err instanceof Error ? err.message : "The upload failed.";
    return Response.json({ error: message }, { status: 502 });
  }
}
