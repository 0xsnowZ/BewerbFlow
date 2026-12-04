import { NextResponse } from "next/server";
import { compileApplicationPdfBundle } from "@/lib/pdf/compiler";
import { PdfCompileRequestSchema } from "@/lib/schemas";
import { readVaultState } from "@/lib/storage/repository";

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const payload = PdfCompileRequestSchema.parse(await request.json());
    const state = readVaultState();
    const compiled = await compileApplicationPdfBundle({
      profile: state.profile,
      documents: state.documents,
      payload,
    });

    const safeCompany = payload.lead.company
      .replace(/[^a-zA-Z0-9_-]+/g, "_")
      .replace(/^_+|_+$/g, "")
      .slice(0, 48) || "Bewerbung";
    const safeName = state.profile.fullName
      .replace(/[^a-zA-Z0-9_-]+/g, "_")
      .slice(0, 32);

    return new NextResponse(Buffer.from(compiled.bytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="Bewerbung_${safeName}_${safeCompany}.pdf"`,
        "X-BewerbFlow-Pages": String(compiled.pageCount),
        "X-BewerbFlow-Size-Bytes": String(compiled.sizeBytes),
        "X-BewerbFlow-Under-Limit": String(compiled.underEmailLimit),
        "X-BewerbFlow-Breakdown": JSON.stringify(compiled.attachmentSizes),
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "PDF compilation failed" },
      { status: 400 }
    );
  }
}
