import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  SessionTokenPayload,
  signSessionToken,
  verifySessionToken,
} from "@/lib/auth/crypto";
import { PublicUser } from "@/lib/auth/users";

export type SessionUser = SessionTokenPayload;

export function attachSessionCookie(response: NextResponse, user: PublicUser): NextResponse {
  const token = signSessionToken({
    uid: user.id,
    email: user.email,
    name: user.name,
    plan: user.plan,
    provider: user.authProvider,
  });

  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
  return response;
}

export function clearSessionCookieOnResponse(response: NextResponse): NextResponse {
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function unauthorizedResponse(): NextResponse {
  return NextResponse.json(
    { error: "Authentication required", code: "UNAUTHORIZED" },
    { status: 401 }
  );
}
