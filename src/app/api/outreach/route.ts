import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser, unauthorizedResponse } from "@/lib/auth/session";
import { calculateStaggeredSchedule } from "@/lib/outreach/drip";
import { dispatchApplicationEmail } from "@/lib/outreach/mailer";
import { compileApplicationPdfBundle } from "@/lib/pdf/compiler";
import { DripConfigSchema } from "@/lib/schemas";
import {
  readBundlePdfBytes,
  readVaultState,
  storeBundlePdfBytes,
  writeVaultState,
} from "@/lib/storage/repository";

export const maxDuration = 60;

const OutreachActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("schedule"),
    applicationIds: z.array(z.string()).min(1),
    dripConfig: DripConfigSchema.partial().optional(),
  }),
  z.object({
    action: z.literal("togglePause"),
    paused: z.boolean(),
  }),
  z.object({
    action: z.literal("sendNow"),
    applicationId: z.string().optional(),
    gmailAccessToken: z.string().optional(),
  }),
]);

export async function POST(request: Request) {
  const session = await getSessionUser();
  if (!session) return unauthorizedResponse();
  try {
    const body = OutreachActionSchema.parse(await request.json());
    const state = readVaultState(session.uid);

    if (body.action === "togglePause") {
      const nextConfig = { ...state.dripConfig, paused: body.paused };
      writeVaultState({ ...state, dripConfig: nextConfig }, session.uid);
      return NextResponse.json({ dripConfig: nextConfig, applications: state.applications });
    }

    if (body.action === "schedule") {
      const nextConfig = DripConfigSchema.parse({ ...state.dripConfig, ...(body.dripConfig || {}), paused: false });
      const targetSet = new Set(body.applicationIds);
      const toSchedule = state.applications.filter(
        (a) => targetSet.has(a.id) && (a.status === "draft" || a.status === "approved")
      );

      if (toSchedule.length === 0) {
        return NextResponse.json({ error: "No draft/approved applications selected" }, { status: 400 });
      }

      const slots = calculateStaggeredSchedule(
        toSchedule.length,
        nextConfig,
        new Date(),
        state.applications
      );
      const slotById = new Map(toSchedule.map((a, i) => [a.id, slots[i]]));

      const nextApps = state.applications.map((app) => {
        const scheduledAt = slotById.get(app.id);
        if (!scheduledAt) return app;
        return {
          ...app,
          status: "queued" as const,
          scheduledAt,
          updatedAt: new Date().toISOString(),
        };
      });

      writeVaultState({ ...state, applications: nextApps, dripConfig: nextConfig }, session.uid);
      return NextResponse.json({
        scheduledCount: toSchedule.length,
        dripConfig: nextConfig,
        applications: nextApps,
      });
    }

    // action === "sendNow"
    if (!body.applicationId && state.dripConfig.paused) {
      return NextResponse.json({ error: "Drip queue is paused" }, { status: 409 });
    }

    const candidate = body.applicationId
      ? state.applications.find((a) => a.id === body.applicationId)
      : state.applications
          .filter((a) => a.status === "queued" || a.status === "approved")
          .sort((a, b) => (a.scheduledAt || "").localeCompare(b.scheduledAt || ""))[0];

    if (!candidate) {
      return NextResponse.json({ error: "No queued or selected application ready to send" }, { status: 404 });
    }

    let pdfBytes = readBundlePdfBytes(candidate.bundleKey, session.uid);
    let nextBundleKey = candidate.bundleKey;
    if (!pdfBytes) {
      const lead = state.leads.find((l) => l.id === candidate.leadId) || {
        id: candidate.leadId,
        company: candidate.company,
        jobTitle: candidate.jobTitle,
        email: candidate.recipientEmail,
        street: "",
        plz: "",
        city: candidate.city,
        contact: candidate.recipientName,
        salutation: candidate.draft.salutation,
        website: "",
        phone: "",
        sourcePortal: candidate.sourcePortal,
        specialtyNote: "",
      };
      const compiled = await compileApplicationPdfBundle({
        profile: state.profile,
        documents: state.documents,
        payload: {
          lead,
          draft: {
            subject: candidate.draft.subject,
            salutation: candidate.draft.salutation,
            paragraphs: candidate.draft.paragraphs,
            closing: candidate.draft.closing,
          },
          sections: { deckblatt: true, anschreibe: true, lebenslauf: true, arbeitsproben: true },
        },
        userId: session.uid,
      });
      nextBundleKey = storeBundlePdfBytes(compiled.bytes, "app", session.uid);
      pdfBytes = Buffer.from(compiled.bytes);
    }

    const dispatchRes = await dispatchApplicationEmail({
      profile: state.profile,
      application: candidate,
      pdfBytes,
      gmailAccessToken: body.gmailAccessToken,
    });

    const nowIso = new Date().toISOString();
    const nextApps = state.applications.map((a) =>
      a.id === candidate.id
        ? {
            ...a,
            status: "sent" as const,
            bundleKey: nextBundleKey,
            sentAt: nowIso,
            deliveryMode: dispatchRes.deliveryMode,
            providerMessageId: dispatchRes.providerMessageId,
            updatedAt: nowIso,
          }
        : a
    );

    writeVaultState({ ...state, applications: nextApps }, session.uid);
    return NextResponse.json({
      dispatchedId: candidate.id,
      deliveryMode: dispatchRes.deliveryMode,
      providerMessageId: dispatchRes.providerMessageId,
      mimeSizeBytes: dispatchRes.mimeSizeBytes,
      applications: nextApps,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Outreach action failed" },
      { status: 400 }
    );
  }
}
