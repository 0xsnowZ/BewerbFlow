import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getSessionUser, unauthorizedResponse } from "@/lib/auth/session";
import { analyzeVaultDiagnostics, extractCertificateOcr } from "@/lib/ocr/extractor";
import { DocumentKindSchema, VaultDocument } from "@/lib/schemas";
import {
  detectAllowedMimeFromBytes,
  readVaultState,
  resolveSafeUploadPath,
  storeUploadedFile,
  writeVaultState,
} from "@/lib/storage/repository";

const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;
export const maxDuration = 60;

export async function POST(request: Request) {
  const session = await getSessionUser();
  if (!session) return unauthorizedResponse();
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Missing file field" }, { status: 400 });
    }
    if (file.size === 0 || file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "File size must be between 1 byte and 15 MB" },
        { status: 400 }
      );
    }

    const rawKind = formData.get("kind");
    const kindHint =
      typeof rawKind === "string" && rawKind ? DocumentKindSchema.parse(rawKind) : undefined;
    const rawCaption = formData.get("caption");
    const caption = typeof rawCaption === "string" ? rawCaption.trim().slice(0, 160) : "";

    const buffer = Buffer.from(await file.arrayBuffer());
    const verifiedMime = detectAllowedMimeFromBytes(buffer);
    if (!verifiedMime) {
      return NextResponse.json(
        { error: "Unsupported file signature. Only PDF, PNG, JPG, or WEBP are permitted." },
        { status: 415 }
      );
    }

    const storageKey = storeUploadedFile(buffer, verifiedMime, session.uid);
    const fullPath = resolveSafeUploadPath(storageKey, session.uid);

    const { inferredKind, facts } = await extractCertificateOcr(
      fullPath,
      buffer,
      verifiedMime,
      file.name,
      kindHint
    );

    const state = readVaultState(session.uid);
    const newDoc: VaultDocument = {
      id: `doc-${crypto.randomUUID().slice(0, 8)}`,
      kind: inferredKind,
      originalName: file.name.slice(0, 140),
      mimeType: verifiedMime,
      sizeBytes: buffer.byteLength,
      storageKey,
      caption,
      sortOrder: state.documents.length,
      includeInBundle: inferredKind !== "portrait",
      ocr: facts,
      verifiedByUser: false,
      createdAt: new Date().toISOString(),
    };

    const nextState = writeVaultState(
      {
        ...state,
        documents: [...state.documents, newDoc],
      },
      session.uid
    );
    const diagnostics = analyzeVaultDiagnostics(nextState.profile, nextState.documents);

    return NextResponse.json({ document: newDoc, diagnostics }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed" },
      { status: 400 }
    );
  }
}
