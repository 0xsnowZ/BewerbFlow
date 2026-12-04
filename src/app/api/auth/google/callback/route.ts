import { NextRequest, NextResponse } from "next/server";
import { sanitizeRedirectPath } from "@/lib/auth/crypto";
import { attachSessionCookie } from "@/lib/auth/session";
import { findOrCreateGoogleUser } from "@/lib/auth/users";
import { OAUTH_STATE_COOKIE } from "@/app/api/auth/google/route";

export async function GET(request: NextRequest) {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");
  const oauthError = request.nextUrl.searchParams.get("error");
  const rawStateCookie = request.cookies.get(OAUTH_STATE_COOKIE)?.value;

  const failRedirect = (reason: string) => {
    const res = NextResponse.redirect(new URL(`/login?error=${encodeURIComponent(reason)}`, request.url));
    res.cookies.delete(OAUTH_STATE_COOKIE);
    return res;
  };

  if (oauthError || !code || !state || !rawStateCookie || !clientId || !clientSecret) {
    return failRedirect("google_auth_cancelled");
  }

  let savedNonce = "";
  let fromPath = "/studio";
  try {
    const parsed = JSON.parse(Buffer.from(rawStateCookie, "base64url").toString("utf8")) as {
      nonce?: string;
      from?: string;
    };
    savedNonce = parsed.nonce || "";
    fromPath = sanitizeRedirectPath(parsed.from, "/studio");
  } catch {
    return failRedirect("invalid_oauth_state");
  }

  if (!savedNonce || savedNonce !== state) {
    return failRedirect("oauth_state_mismatch");
  }

  try {
    const redirectUri = new URL("/api/auth/google/callback", request.url).toString();
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });
    if (!tokenRes.ok) return failRedirect("google_token_exchange_failed");

    const tokenJson = (await tokenRes.json()) as { access_token?: string };
    if (!tokenJson.access_token) return failRedirect("google_token_missing");

    const profileRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${tokenJson.access_token}` },
    });
    if (!profileRes.ok) return failRedirect("google_profile_failed");

    const profile = (await profileRes.json()) as {
      sub?: string;
      email?: string;
      name?: string;
    };
    if (!profile.email || !profile.sub) return failRedirect("google_email_missing");

    const user = findOrCreateGoogleUser({
      email: profile.email,
      name: profile.name || profile.email,
      googleSub: profile.sub,
    });

    const successRes = NextResponse.redirect(new URL(fromPath, request.url));
    successRes.cookies.delete(OAUTH_STATE_COOKIE);
    return attachSessionCookie(successRes, user);
  } catch {
    return failRedirect("google_auth_error");
  }
}
