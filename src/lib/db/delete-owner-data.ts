import { prisma } from "./prisma";

/**
 * Deletes everything a person owns. Better Auth removes the user, their sessions and their
 * sign-in accounts, but chats, runs and files only point to a user through a plain `ownerId`
 * text field (there is no database relation), so nothing deletes them automatically.
 * All of it happens in one transaction: either everything goes, or nothing does.
 *
 * Not covered: the uploaded files themselves (Cloudinary) and any running sandboxes (E2B).
 * Their database rows are deleted here, so nothing in the app can reach them any more.
 */
export async function deleteOwnerData(ownerId: string) {
  const runs = await prisma.run.findMany({ where: { ownerId }, select: { id: true } });
  const runIds = runs.map((run) => run.id);

  await prisma.$transaction([
    // RunStep has no relation to Run either, so its rows are removed by run id
    prisma.runStep.deleteMany({ where: { runId: { in: runIds } } }),
    // Deleting a chat also deletes its messages and attached files (onDelete: Cascade)
    prisma.chat.deleteMany({ where: { ownerId } }),
    // Runs that were never attached to a chat, and files uploaded but never sent
    prisma.run.deleteMany({ where: { ownerId } }),
    prisma.chatFile.deleteMany({ where: { ownerId } }),
    prisma.ownerSettings.deleteMany({ where: { ownerId } }),
  ]);
}
