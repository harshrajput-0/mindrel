import "server-only";
import { inngest } from "@/inngest/client";
import { ACCOUNT_DELETED_EVENT } from "@/lib/constants";
import { deleteOwnerData } from "@/lib/db/delete-owner-data";
import { killSandboxes } from "@/lib/sandbox/e2b";
import { cloudinaryFileFromUrl, deleteManyFromCloudinary } from "@/lib/storage/delete";

// These can be swapped for fakes in tests. In the app the defaults are used.
interface Deps {
  deleteData?: typeof deleteOwnerData;
  send?: (event: { name: string; data: unknown }) => Promise<unknown>;
  deleteFiles?: typeof deleteManyFromCloudinary;
  stopSandboxes?: typeof killSandboxes;
}

/**
 * Runs just before Better Auth deletes a user (see `user.deleteUser.beforeDelete` in auth.ts).
 *
 *  1. Deletes their chats, runs, files and settings from the database.
 *     If this throws, the account is NOT deleted.
 *  2. Asks an Inngest job to delete their uploaded files and profile picture from Cloudinary and
 *     stop their sandboxes. That job retries on its own if Cloudinary or E2B is having a bad moment.
 *     If Inngest itself is down, we try the same cleanup right here instead.
 */
export async function cleanUpBeforeDelete(
  user: { id: string; image?: string | null },
  deps: Deps = {},
) {
  const {
    deleteData = deleteOwnerData,
    send = (event) => inngest.send(event),
    deleteFiles = deleteManyFromCloudinary,
    stopSandboxes = killSandboxes,
  } = deps;

  const leftovers = await deleteData(user.id);

  // The profile picture is also in Cloudinary when the person uploaded one
  const avatar = cloudinaryFileFromUrl(user.image);
  const files = avatar ? [...leftovers.files, avatar] : leftovers.files;
  const sandboxIds = leftovers.sandboxIds;

  if (files.length === 0 && sandboxIds.length === 0) return;

  try {
    await send({ name: ACCOUNT_DELETED_EVENT, data: { files, sandboxIds } });
  } catch (error) {
    // The database rows are already gone, so this is the last chance to clean up
    console.error("Could not queue the account cleanup. Cleaning up directly instead.", error);
    await Promise.allSettled([deleteFiles(files), stopSandboxes(sandboxIds)]);
  }
}
