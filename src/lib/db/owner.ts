import "server-only";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";

export const GUEST_COOKIE = "mindrel_owner";
const COOKIE_MAX_AGE_SEC = 60 * 60 * 24 * 365; // one year
const VALID_ID = /^[a-zA-Z0-9-]{20,64}$/;

const secureFlag = () => (process.env.NODE_ENV === "production" ? "; Secure" : "");

// Anonymous id from browser cookie or null
export async function getGuestId(): Promise<string | null> {
  const value = (await cookies()).get(GUEST_COOKIE)?.value;
  return value && VALID_ID.test(value) ? value : null;
}

// Signed In: the user id
// Otherwise: guest id or null
export async function getOwnerId(): Promise<string | null> {
  const session = await getSession();
  return session?.user.id ?? (await getGuestId());
}

// Create ID if not has one and set it in cookie for browser
export async function getOrCreateOwner(): Promise<{ ownerId: string; setCookie: string | null }> {
  const session = await getSession();
  if (session) return { ownerId: session.user.id, setCookie: null };

  const existing = await getGuestId();
  if (existing) return { ownerId: existing, setCookie: null };

  const ownerId = crypto.randomUUID();
  const setCookie = `${GUEST_COOKIE}=${ownerId}; Path=/; Max-Age=${COOKIE_MAX_AGE_SEC}; HttpOnly; SameSite=Lax${secureFlag()}`;
  return { ownerId, setCookie };
}

// A Set-Cookie header value that deletes the guest cookie.
export function clearGuestCookie(): string {
  return `${GUEST_COOKIE}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax${secureFlag()}`;
}

// Find run belong to owner (browser) otherwise return null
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
