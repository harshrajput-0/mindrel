import { getSession } from "@/lib/auth/session";
import { getGuestId, clearGuestCookie } from "@/lib/db/owner";
import { claimGuestData } from "@/lib/auth/claim";

export async function POST() {
  const session = await getSession();
  if (!session) return Response.json({ error: "Not signed in" }, { status: 401 });

  const guestId = await getGuestId();
  if (!guestId) return Response.json({ claimed: 0 }); // Nothing to do

  const claimed = await claimGuestData(guestId, session.user.id);

  const res = Response.json({ claimed });
  // User is only a user after this
  res.headers.append("Set-Cookie", clearGuestCookie());
  return res;
}
