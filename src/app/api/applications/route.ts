import { NextResponse } from "next/server";
import { getSessionUser, unauthorizedResponse } from "@/lib/auth/session";
import { readVaultState } from "@/lib/storage/repository";

export async function GET() {
  const session = await getSessionUser();
  if (!session) return unauthorizedResponse();
  const state = readVaultState(session.uid);
  const smtpConfigured = Boolean(
    process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS
  );
  return NextResponse.json({
    applications: state.applications,
    dripConfig: state.dripConfig,
    leads: state.leads,
    smtpConfigured,
  });
}
