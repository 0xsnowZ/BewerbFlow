import { NextResponse } from "next/server";
import { readVaultState } from "@/lib/storage/repository";

export async function GET() {
  const state = readVaultState();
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
