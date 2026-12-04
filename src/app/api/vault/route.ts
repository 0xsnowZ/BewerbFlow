import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser, unauthorizedResponse } from "@/lib/auth/session";
import { analyzeVaultDiagnostics } from "@/lib/ocr/extractor";
import { CandidateProfileSchema, VaultDocumentSchema } from "@/lib/schemas";
import {
  buildDefaultVaultState,
  buildStarterVaultState,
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
  const session = await getSessionUser();
  if (!session) return unauthorizedResponse();
  const state = readVaultState(session.uid);
  const diagnostics = analyzeVaultDiagnostics(state.profile, state.documents);
  return NextResponse.json({ ...state, diagnostics });
}

export async function PUT(request: Request) {
  const session = await getSessionUser();
  if (!session) return unauthorizedResponse();
  try {
    const body = await request.json();
    const parsed = VaultUpdateSchema.parse(body);

    const current = readVaultState(session.uid);
    if (parsed.action === "resetDemo") {
      for (const doc of current.documents) {
        deleteStoredFile(doc.storageKey, session.uid);
      }
      const nextBase =
        session.provider === "demo"
          ? buildDefaultVaultState()
          : buildStarterVaultState({ fullName: session.name, email: session.email });
      const reset = writeVaultState(nextBase, session.uid);
      const diagnostics = analyzeVaultDiagnostics(reset.profile, reset.documents);
      return NextResponse.json({ ...reset, diagnostics });
    }

    const nextState = writeVaultState(
      {
        ...current,
        profile: parsed.profile ?? current.profile,
        documents: parsed.documents ?? current.documents,
      },
      session.uid
    );
    const diagnostics = analyzeVaultDiagnostics(nextState.profile, nextState.documents);
    return NextResponse.json({ ...nextState, diagnostics });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid vault payload" },
      { status: 400 }
    );
  }
}
