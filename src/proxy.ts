import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

const DEV_ONLY = /^\/(test|api\/testing)(\/|$)/;

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (process.env.NODE_ENV === "production" && DEV_ONLY.test(pathname)) {
    return NextResponse.json({ error: "Not available in production" }, { status: 404 });
  }

  const hasSession = Boolean(getSessionCookie(request));
  const isAuthPage = pathname === "/login" || pathname === "/register";

  // A dead cookie is removed by /api/session-expired, so no exception is needed here
  if (hasSession && isAuthPage) {
    return NextResponse.redirect(new URL("/chat", request.url));
  }

  if (!hasSession && pathname.startsWith("/chat")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/login", "/register", "/chat/:path*", "/test/:path*", "/api/testing/:path*"],
};
