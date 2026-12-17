import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

import { signInHref } from "@/lib/auth/callback";

/**
 * Optimistic auth guard for protected pages.
 *
 * When the session cookie is missing, send the user to /sign-in with the page
 * they tried to open as `callbackUrl`, so they land back there after login.
 * Expired/revoked sessions are still verified server-side by `requireRole`.
 */
export function proxy(request: NextRequest) {
  if (getSessionCookie(request)) {
    return NextResponse.next();
  }

  const { pathname, search } = request.nextUrl;

  return NextResponse.redirect(
    new URL(signInHref(`${pathname}${search}`), request.url)
  );
}

export const config = {
  matcher: ["/dashboard/:path*", "/profile"],
};
