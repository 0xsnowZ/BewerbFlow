import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { findUserById, PublicUser } from "@/lib/auth/users";

export async function GET() {
  const googleConfigured = Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
  );
  const demoEnabled = process.env.ALLOW_DEMO_LOGIN !== "false";

  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({
      authenticated: false,
      user: null,
      googleConfigured,
      demoEnabled,
    });
  }

  const stored = findUserById(session.uid);
  const user: PublicUser = stored || {
    id: session.uid,
    email: session.email,
    name: session.name,
    authProvider: session.provider,
    emailVerified: session.provider !== "credentials",
    plan: session.plan,
  };

  return NextResponse.json({
    authenticated: true,
    user,
    googleConfigured,
    demoEnabled,
  });
}
