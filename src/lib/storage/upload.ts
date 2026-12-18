import { UploadApiResponse } from "cloudinary";
import { FileKind } from "../chat";
import { cloudinary } from "./cloudinary";

// Cloudinary buckets uploads into three resource types; everything that
// isn't an image or a video goes in "raw" (pdf, office docs, audio).
function resourceTypeFor(kind: FileKind): "image" | "video" | "raw" {
  if (kind === "image") return "image";
  if (kind === "video" || kind === "audio") return "video"; // Cloudinary serves audio from the video pipeline
  return "raw";
}

export async function uploadToCloudinary(file: File, kind: FileKind) {
  const bytes = Buffer.from(await file.arrayBuffer());
  const resourceType = resourceTypeFor(kind);

  const result = await new Promise<UploadApiResponse>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { resource_type: resourceType, folder: "mindrel/chat-attachments" },
      (err, res) => (err || !res ? reject(err ?? new Error("Upload failed")) : resolve(res)),
    );
    stream.end(bytes);
  });

  return {
    publicId: result.public_id,
    resourceType,
    format: result.format ?? null,
    url: result.secure_url,
    bytes: result.bytes,
  };
}
