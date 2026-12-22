import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";

// Pages cannot delete cookies, so they send a dead session here. It removes the Better Auth
// cookies, which lets the person use /login and /register again.
export async function GET(request: NextRequest) {
  // Never log out someone whose session still works
  if (await getSession()) return NextResponse.redirect(new URL("/chat", request.url));

  const response = NextResponse.redirect(new URL("/login?expired=1", request.url));
  for (const { name } of request.cookies.getAll()) {
    if (!name.includes("better-auth.")) continue;
    response.cookies.set(name, "", { path: "/", maxAge: 0, secure: name.startsWith("__Secure-") });
  }
  return response;
}
