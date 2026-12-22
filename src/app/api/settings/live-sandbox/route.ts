import { z } from "zod";
import { prisma, getOwnerId } from "@/lib/db";

// The "Live sandbox" switch in Settings > General.
// It is saved on the server for this owner. The server reads it when a build finishes,
// so a flag sent by the browser at that moment is never trusted.

export async function GET() {
  const ownerId = await getOwnerId();
  if (!ownerId) return Response.json({ liveSandbox: false }); // not signed in

  const settings = await prisma.ownerSettings.findUnique({ where: { ownerId } });
  return Response.json({ liveSandbox: settings?.liveSandbox ?? false });
}

const bodySchema = z.object({ liveSandbox: z.boolean() });

export async function POST(req: Request) {
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Bad request" }, { status: 400 });

  const ownerId = await getOwnerId();
  if (!ownerId) return Response.json({ error: "Please log in." }, { status: 401 });
  await prisma.ownerSettings.upsert({
    where: { ownerId },
    create: { ownerId, liveSandbox: parsed.data.liveSandbox },
    update: { liveSandbox: parsed.data.liveSandbox },
  });

  return Response.json({ liveSandbox: parsed.data.liveSandbox });
}
