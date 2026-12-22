import { cloudinary } from "./cloudinary";

// Permanently removes a file from Cloudinary. Only used by cleanup jobs: never because a chat
// is viewed or renamed, since a sent attachment should stay. The jobs are the orphaned-upload
// cleanup and the cleanup after someone deletes their account (src/inngest/cleanup-deleted-account.ts).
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

export interface CloudinaryFile {
  publicId: string;
  resourceType: string; // "image" | "video" | "raw" (ChatFile.resourceType is a plain string)
}

const DELETE_BATCH_SIZE = 20; // delete this many at once, so a person with hundreds of files doesn't flood Cloudinary

function toResourceType(value: string): "image" | "video" | "raw" {
  return value === "video" || value === "raw" ? value : "image";
}

/** Deletes many files. Returns how many could NOT be deleted (0 means all done). */
export async function deleteManyFromCloudinary(files: CloudinaryFile[]): Promise<number> {
  let failed = 0;

  for (let i = 0; i < files.length; i += DELETE_BATCH_SIZE) {
    const batch = files.slice(i, i + DELETE_BATCH_SIZE);
    const results = await Promise.all(
      batch.map((file) => deleteFromCloudinary(file.publicId, toResourceType(file.resourceType))),
    );
    failed += results.filter((deleted) => !deleted).length;
  }

  return failed;
}

/**
 * Works out which Cloudinary file a URL points to, so a profile picture can be deleted.
 * Returns null for anything that isn't a Cloudinary URL (for example a Google profile picture).
 */
export function cloudinaryFileFromUrl(url: string | null | undefined): CloudinaryFile | null {
  if (!url) return null;

  const match = url.match(
    /^https:\/\/res\.cloudinary\.com\/[^/]+\/(image|video|raw)\/upload\/(?:v\d+\/)?([^?#]+)/,
  );
  if (!match) return null;

  const [, resourceType, path] = match;
  // Images and videos are stored without a file extension, but the URL we build adds it back.
  // Raw files keep their extension as part of the id.
  const publicId = resourceType === "raw" ? path : path.replace(/\.[a-z0-9]+$/i, "");

  return { publicId, resourceType };
}
