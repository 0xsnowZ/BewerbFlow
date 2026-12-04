import { NextResponse } from "next/server";
import { isServerlessRuntime, resolveDataRoot } from "@/lib/storage/repository";

export async function GET() {
  const serverless = isServerlessRuntime();
  return NextResponse.json({
    ok: true,
    service: "bewerbflow",
    environment: process.env.VERCEL_ENV || "local",
    storageMode: serverless ? "tmp-ephemeral" : "local-disk",
    dataRoot: resolveDataRoot(),
    aiProviders: {
      gemini: Boolean(process.env.GEMINI_API_KEY),
      openai: Boolean(process.env.OPENAI_API_KEY),
    },
    smtpConfigured: Boolean(process.env.SMTP_HOST && process.env.SMTP_USER),
  });
}
