import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

const DEV_ONLY = /^\/(test|api\/testing)(\/|$)/;

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (process.env.NODE_ENV === "production" && DEV_ONLY.test(pathname)) {
    return NextResponse.json({ error: "Not available in production" }, { status: 404 });
  }

  const hasSession = Boolean(getSessionCookie(request));

  if (hasSession && (pathname === "/login" || pathname === "/register")) {
    return NextResponse.redirect(new URL("/chat", request.url));
  }

  // TODO (UNCOMMENT): REDIRECT TO LOGIN IF NOT LOGGED IN
  // if (!hasSession && pathname.startsWith("/chat")) {
  //   return NextResponse.redirect(new URL("/login", request.url));
  // }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/login",
    "/register",
    "/test/:path*",
    "/api/testing/:path*",
    // TODO (UNCOMMENT): REDIRECT TO LOGIN IF NOT LOGGED IN
    // "/chat/:path*",
  ],
};
