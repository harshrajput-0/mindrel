import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

const DEV_ONLY = /^\/(test|api\/testing)(\/|$)/;

export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  if (process.env.NODE_ENV === "production" && DEV_ONLY.test(pathname)) {
    return NextResponse.json({ error: "Not available in production" }, { status: 404 });
  }

  const hasSession = Boolean(getSessionCookie(request));
  const isAuthPage = pathname === "/login" || pathname === "/register";

  // "expired" means the cookie exists but is no longer valid, so stay on login
  if (hasSession && isAuthPage && !searchParams.has("expired")) {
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
