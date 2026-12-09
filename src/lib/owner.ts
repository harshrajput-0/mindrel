import "server-only";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

const COOKIE_NAME = "mindrel_owner";
const COOKIE_MAX_AGE_SEC = 60 * 60 * 24 * 365; // one year
const VALID_ID = /^[a-zA-Z0-9-]{20,64}$/;

// OwnerId from broser, null if none
// Replace with real authentication
export async function getOwnerId(): Promise<string | null> {
  const value = (await cookies()).get(COOKIE_NAME)?.value;
  return value && VALID_ID.test(value) ? value : null;
}

// Create ID if not has one and set it in cookie for browser
export async function getOrCreateOwner(): Promise<{ ownerId: string; setCookie: string | null }> {
  const existing = await getOwnerId();
  if (existing) return { ownerId: existing, setCookie: null };

  const ownerId = crypto.randomUUID();
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  const setCookie = `${COOKIE_NAME}=${ownerId}; Path=/; Max-Age=${COOKIE_MAX_AGE_SEC}; HttpOnly: SameSite=Lax${secure}`;

  return { ownerId, setCookie };
}

// Find run belong to owner (browser) otherwise return null
export async function getOwnerRun(runId: string) {
  const ownerId = await getOwnerId();
  if (!ownerId) return null;

  const run = await prisma.run.findUnique({
    where: { id: runId },
  });

  // Check if runId exist or belong to someone else and return null
  if (!run || run.ownerId !== ownerId) return null;

  return run;
}
