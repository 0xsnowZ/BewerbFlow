import { NextResponse } from "next/server";
import { z } from "zod";
import { analyzeVaultDiagnostics } from "@/lib/ocr/extractor";
import { CandidateProfileSchema, VaultDocumentSchema } from "@/lib/schemas";
import {
  buildDefaultVaultState,
  deleteStoredFile,
  readVaultState,
  writeVaultState,
} from "@/lib/storage/repository";

const VaultUpdateSchema = z.object({
  action: z.enum(["update", "resetDemo"]).optional(),
  profile: CandidateProfileSchema.optional(),
  documents: z.array(VaultDocumentSchema).optional(),
});

export async function GET() {
  const state = readVaultState();
  const diagnostics = analyzeVaultDiagnostics(state.profile, state.documents);
  return NextResponse.json({ ...state, diagnostics });
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const parsed = VaultUpdateSchema.parse(body);

    const current = readVaultState();
    if (parsed.action === "resetDemo") {
      for (const doc of current.documents) {
        deleteStoredFile(doc.storageKey);
      }
      const reset = writeVaultState(buildDefaultVaultState());
      const diagnostics = analyzeVaultDiagnostics(reset.profile, reset.documents);
      return NextResponse.json({ ...reset, diagnostics });
    }

    const nextState = writeVaultState({
      ...current,
      profile: parsed.profile ?? current.profile,
      documents: parsed.documents ?? current.documents,
    });
    const diagnostics = analyzeVaultDiagnostics(nextState.profile, nextState.documents);
    return NextResponse.json({ ...nextState, diagnostics });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid vault payload" },
      { status: 400 }
    );
  }
}
