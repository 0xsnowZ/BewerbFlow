import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { sanitizeRedirectPath } from "@/lib/auth/crypto";

export const OAUTH_STATE_COOKIE = "bf_oauth_state";

export async function GET(request: NextRequest) {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  const fromPath = sanitizeRedirectPath(request.nextUrl.searchParams.get("from"), "/studio");

  if (!clientId || !clientSecret) {
    return NextResponse.redirect(new URL("/login?error=google_not_configured", request.url));
  }

  const nonce = crypto.randomBytes(24).toString("hex");
  const statePayload = JSON.stringify({ nonce, from: fromPath });
  const encodedState = Buffer.from(statePayload, "utf8").toString("base64url");
  const redirectUri = new URL("/api/auth/google/callback", request.url).toString();

  const googleAuthUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  googleAuthUrl.searchParams.set("client_id", clientId);
  googleAuthUrl.searchParams.set("redirect_uri", redirectUri);
  googleAuthUrl.searchParams.set("response_type", "code");
  googleAuthUrl.searchParams.set("scope", "openid email profile");
  googleAuthUrl.searchParams.set("state", nonce);
  googleAuthUrl.searchParams.set("prompt", "select_account");

  const res = NextResponse.redirect(googleAuthUrl);
  res.cookies.set(OAUTH_STATE_COOKIE, encodedState, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 600,
  });
  return res;
}
