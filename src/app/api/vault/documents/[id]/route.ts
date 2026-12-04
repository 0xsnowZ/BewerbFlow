import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser, unauthorizedResponse } from "@/lib/auth/session";
import { DocumentKindSchema } from "@/lib/schemas";
import {
  deleteStoredFile,
  readStoredFileBytes,
  readVaultState,
  writeVaultState,
} from "@/lib/storage/repository";

const PatchDocSchema = z.object({
  caption: z.string().max(160).optional(),
  includeInBundle: z.boolean().optional(),
  kind: DocumentKindSchema.optional(),
  sortOrder: z.number().int().nonnegative().optional(),
  verifiedByUser: z.boolean().optional(),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionUser();
  if (!session) return unauthorizedResponse();
  const { id } = await context.params;
  const state = readVaultState(session.uid);
  const doc = state.documents.find((d) => d.id === id);
  if (!doc) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }
  const bytes = readStoredFileBytes(doc.storageKey, session.uid);
  if (!bytes) {
    return NextResponse.json({ error: "Stored binary missing" }, { status: 404 });
  }
  return new NextResponse(new Uint8Array(bytes), {
    status: 200,
    headers: {
      "Content-Type": doc.mimeType,
      "Content-Disposition": `inline; filename="${encodeURIComponent(doc.originalName)}"`,
      "Cache-Control": "private, max-age=60",
    },
  });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionUser();
  if (!session) return unauthorizedResponse();
  try {
    const { id } = await context.params;
    const patch = PatchDocSchema.parse(await request.json());
    const state = readVaultState(session.uid);
    const idx = state.documents.findIndex((d) => d.id === id);
    if (idx === -1) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }
    const updatedDoc = { ...state.documents[idx], ...patch };
    const nextDocs = [...state.documents];
    nextDocs[idx] = updatedDoc;
    nextDocs.sort((a, b) => a.sortOrder - b.sortOrder);

    writeVaultState({ ...state, documents: nextDocs }, session.uid);
    return NextResponse.json({ document: updatedDoc });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid update" },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionUser();
  if (!session) return unauthorizedResponse();
  const { id } = await context.params;
  const state = readVaultState(session.uid);
  const doc = state.documents.find((d) => d.id === id);
  if (!doc) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }
  deleteStoredFile(doc.storageKey, session.uid);
  const nextDocs = state.documents
    .filter((d) => d.id !== id)
    .map((d, index) => ({ ...d, sortOrder: index }));
  writeVaultState({ ...state, documents: nextDocs }, session.uid);
  return NextResponse.json({ deleted: id });
}
