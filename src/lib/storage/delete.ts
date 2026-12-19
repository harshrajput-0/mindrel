import { cloudinary } from "./cloudinary";

// Permanently removes a file from Cloudinary. Used by the orphaned-upload
// cleanup job (see src/inngest/cleanup-orphaned-attachments.ts) — never
// called from user-facing code, since a sent attachment should never be
// deleted just because the chat it's in gets viewed, renamed, etc.
export async function deleteFromCloudinary(
  publicId: string,
  resourceType: "image" | "video" | "raw",
): Promise<boolean> {
  try {
    const result = await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
    // Cloudinary returns { result: "ok" } on success, "not found" if it's
    // already gone (treat that as success too — the end state we want is reached)
    return result.result === "ok" || result.result === "not found";
  } catch {
    return false;
  }
}
