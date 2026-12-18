import { prisma } from "@/lib/db/prisma";

// Move everything guest created to user
// Safe to call twice: as once move nothing is left to move
export async function claimGuestData(guestId: string, userId: string): Promise<number> {
  return prisma.$transaction(async (tx) => {
    const { count } = await tx.run.updateMany({
      where: { ownerId: guestId },
      data: { ownerId: userId },
    });
    await tx.chat.updateMany({
      where: { ownerId: guestId },
      data: { ownerId: userId },
    });

    const guestSettings = await tx.ownerSettings.findUnique({
      where: { ownerId: guestId },
    });

    if (guestSettings) {
      // LiveSandbox setting, if user has already has (other device) theirs win.
      // Otherwise they inherit guest settingss
      await tx.ownerSettings.upsert({
        where: { ownerId: userId },
        create: { ownerId: userId, liveSandbox: guestSettings.liveSandbox },
        update: {},
      });
      await tx.ownerSettings.delete({
        where: { ownerId: guestId },
      });
    }
    return count;
  });
}
