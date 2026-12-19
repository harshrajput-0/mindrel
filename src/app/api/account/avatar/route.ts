// src/app/api/account/avatar/route.ts
import { getOrCreateOwner } from "@/lib/db/owner";
import { uploadToCloudinary, cloudinaryUrl } from "@/lib/storage";

const MAX_AVATAR_BYTES = 5 * 1024 * 1024; // keep in sync with useSettings.ts

export async function POST(req: Request) {
  const { ownerId } = await getOrCreateOwner();
  if (!ownerId) return Response.json({ error: "Not signed in" }, { status: 401 });

  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return Response.json({ error: "No file" }, { status: 400 });
  if (!file.type.startsWith("image/"))
    return Response.json({ error: "Not an image" }, { status: 400 });
  if (file.size > MAX_AVATAR_BYTES)
    return Response.json({ error: "Image too large" }, { status: 400 });

  try {
    const stored = await uploadToCloudinary(file, "image");
    const url = cloudinaryUrl(stored.publicId, stored.resourceType, stored.format);
    return Response.json({ url });
  } catch {
    return Response.json({ error: "Upload failed" }, { status: 502 });
  }
}
