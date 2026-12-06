import { NextResponse } from "next/server";

export function middleware() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { error: "Not available in production" },
      { status: 404 },
    );
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/api/testing/:path*", "/test/:path*"],
};