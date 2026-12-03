import { NextResponse } from "next/server";
import { AUTH_COOKIE } from "@/lib/authCookie";

// First, cheap gate for the private pages. The real session lives in a cookie on
// the API domain, which this proxy can't see, so it only checks the hint cookie
// set at login. The auth guard and the server do the real verification.
export function proxy(request) {
  if (!request.cookies.has(AUTH_COOKIE)) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/cards/:path*",
    "/snippets/:path*",
    "/bookmarks/:path*",
    "/profile/:path*",
    "/settings/:path*",
  ],
};