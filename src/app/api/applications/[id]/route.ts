import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser, unauthorizedResponse } from "@/lib/auth/session";
import { ApplicationStatusSchema } from "@/lib/schemas";
import {
  deleteBundlePdf,
  readBundlePdfBytes,
  readVaultState,
  writeVaultState,
} from "@/lib/storage/repository";

const PatchAppSchema = z.object({
  status: ApplicationStatusSchema.optional(),
  emailSubject: z.string().min(1).optional(),
  emailBody: z.string().min(1).optional(),
  notes: z.string().max(1000).optional(),
  scheduledAt: z.string().nullable().optional(),
});

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionUser();
  if (!session) return unauthorizedResponse();
  const { id } = await context.params;
  const state = readVaultState(session.uid);
  const app = state.applications.find((a) => a.id === id);
  if (!app) {
    return NextResponse.json({ error: "Application not found" }, { status: 404 });
  }

  const url = new URL(request.url);
  if (url.searchParams.get("download") === "pdf") {
    const bytes = readBundlePdfBytes(app.bundleKey, session.uid);
    if (!bytes) {
      return NextResponse.json({ error: "Compiled PDF bundle missing" }, { status: 404 });
    }
    const safeCompany = app.company.replace(/[^a-zA-Z0-9_-]+/g, "_").slice(0, 48);
    return new NextResponse(new Uint8Array(bytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="Bewerbung_${safeCompany}.pdf"`,
      },
    });
  }

  return NextResponse.json({ application: app });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionUser();
  if (!session) return unauthorizedResponse();
  try {
    const { id } = await context.params;
    const patch = PatchAppSchema.parse(await request.json());
    const state = readVaultState(session.uid);
    const idx = state.applications.findIndex((a) => a.id === id);
    if (idx === -1) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }

    const updated = {
      ...state.applications[idx],
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    const nextApps = [...state.applications];
    nextApps[idx] = updated;
    writeVaultState({ ...state, applications: nextApps }, session.uid);
    return NextResponse.json({ application: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update application" },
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
  const app = state.applications.find((a) => a.id === id);
  if (!app) {
    return NextResponse.json({ error: "Application not found" }, { status: 404 });
  }
  deleteBundlePdf(app.bundleKey, session.uid);
  writeVaultState(
    {
      ...state,
      applications: state.applications.filter((a) => a.id !== id),
    },
    session.uid
  );
  return NextResponse.json({ deleted: id });
}
