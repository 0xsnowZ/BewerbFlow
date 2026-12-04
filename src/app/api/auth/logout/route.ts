import { NextResponse } from "next/server";
import { clearSessionCookieOnResponse } from "@/lib/auth/session";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  return clearSessionCookieOnResponse(res);
}
