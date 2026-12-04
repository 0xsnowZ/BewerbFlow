import { NextRequest, NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  sanitizeRedirectPath,
  verifySessionToken,
} from "@/lib/auth/crypto";

const PROTECTED_PREFIXES = ["/vault", "/studio", "/tracker"];
const AUTH_PAGES = ["/login", "/register"];

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (isProtected && !session) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("from", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  const isAuthPage = AUTH_PAGES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (isAuthPage && session) {
    const fromParam = request.nextUrl.searchParams.get("from");
    const target = sanitizeRedirectPath(fromParam, "/studio");
    return NextResponse.redirect(new URL(target, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/vault/:path*", "/studio/:path*", "/tracker/:path*", "/login", "/register"],
};
