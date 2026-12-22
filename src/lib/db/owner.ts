import "server-only";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";

export const GUEST_COOKIE = "mindrel_owner";
const VALID_ID = /^[a-zA-Z0-9-]{20,64}$/;

const secureFlag = () => (process.env.NODE_ENV === "production" ? "; Secure" : "");

// Anonymous id from browser cookie or null
export async function getGuestId(): Promise<string | null> {
  const value = (await cookies()).get(GUEST_COOKIE)?.value;
  return value && VALID_ID.test(value) ? value : null;
}

// The signed-in user's id, or null. Guests can no longer own anything new.
export async function getOwnerId(): Promise<string | null> {
  const session = await getSession();
  return session?.user.id ?? null;
}

// A Set-Cookie header value that deletes the guest cookie.
export function clearGuestCookie(): string {
  return `${GUEST_COOKIE}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax${secureFlag()}`;
}

// Find run belong to owner otherwise return null
export async function getOwnedRun(runId: string) {
  const ownerId = await getOwnerId();
  if (!ownerId) return null;

  const run = await prisma.run.findUnique({
    where: { id: runId },
  });

  // Check if runId exist or belong to someone else and return null
  if (!run || run.ownerId !== ownerId) return null;

  return run;
}
