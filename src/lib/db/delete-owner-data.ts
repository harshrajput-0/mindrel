import { prisma } from "./prisma";
import { SANDBOX_CLEANUP_WINDOW_MS } from "@/lib/constants";
import type { CloudinaryFile } from "@/lib/storage/delete";

/** Things that live outside our database and still need cleaning up. */
export interface OwnerLeftovers {
  files: CloudinaryFile[]; // uploaded files in Cloudinary
  sandboxIds: string[]; // sandboxes that may still be running
}

type Db = Pick<
  typeof prisma,
  "run" | "chatFile" | "chat" | "runStep" | "ownerSettings" | "$transaction"
>;

/**
 * Deletes everything a person owns from our database. Better Auth removes the user, their
 * sessions and their sign-in accounts, but chats, runs and files only point to a user through a
 * plain `ownerId` text field (there is no database relation), so nothing deletes them for us.
 *
 * All of it happens in one transaction: either everything goes, or nothing does.
 *
 * It also returns the uploaded files and running sandboxes that belonged to the person.
 * The caller cleans those up afterwards (see src/lib/auth/delete-account.ts).
 */
export async function deleteOwnerData(ownerId: string, db: Db = prisma): Promise<OwnerLeftovers> {
  // Read what we need BEFORE the rows are deleted
  const runs = await db.run.findMany({
    where: { ownerId },
    select: { id: true, sandboxId: true, createdAt: true },
  });
  const files = await db.chatFile.findMany({
    where: { ownerId },
    select: { publicId: true, resourceType: true },
  });

  const since = Date.now() - SANDBOX_CLEANUP_WINDOW_MS;
  const sandboxIds = runs
    .filter((run) => run.sandboxId && run.createdAt.getTime() >= since)
    .map((run) => run.sandboxId as string);

  await db.$transaction([
    // RunStep has no relation to Run either, so its rows are removed by run id
    db.runStep.deleteMany({ where: { runId: { in: runs.map((run) => run.id) } } }),
    // Deleting a chat also deletes its messages and attached files (onDelete: Cascade)
    db.chat.deleteMany({ where: { ownerId } }),
    // Runs that were never attached to a chat, and files uploaded but never sent
    db.run.deleteMany({ where: { ownerId } }),
    db.chatFile.deleteMany({ where: { ownerId } }),
    db.ownerSettings.deleteMany({ where: { ownerId } }),
  ]);

  return { files, sandboxIds: [...new Set(sandboxIds)] };
}
