import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser, unauthorizedResponse } from "@/lib/auth/session";
import { generateGroundedDraft } from "@/lib/ai/writer";
import { buildOutreachEmailCopy } from "@/lib/outreach/mailer";
import { compileApplicationPdfBundle } from "@/lib/pdf/compiler";
import { ApplicationRecord } from "@/lib/schemas";
import {
  deleteBundlePdf,
  readVaultState,
  storeBundlePdfBytes,
  writeVaultState,
} from "@/lib/storage/repository";

export const maxDuration = 60;

const BatchRequestSchema = z.object({
  leadIds: z.array(z.string()).optional(),
  customFocus: z.string().max(300).optional(),
  sections: z
    .object({
      deckblatt: z.boolean().default(true),
      anschreibe: z.boolean().default(true),
      lebenslauf: z.boolean().default(true),
      arbeitsproben: z.boolean().default(true),
    })
    .default({ deckblatt: true, anschreibe: true, lebenslauf: true, arbeitsproben: true }),
});

export async function POST(request: Request) {
  const session = await getSessionUser();
  if (!session) return unauthorizedResponse();
  try {
    const body = BatchRequestSchema.parse(await request.json());
    const state = readVaultState(session.uid);
    const targetIds = body.leadIds && body.leadIds.length > 0 ? new Set(body.leadIds) : null;
    const selectedLeads = targetIds
      ? state.leads.filter((l) => targetIds.has(l.id))
      : state.leads;

    if (selectedLeads.length === 0) {
      return NextResponse.json({ error: "No matching leads selected for batch" }, { status: 400 });
    }

    const updatedApps = [...state.applications];
    const generatedNow: ApplicationRecord[] = [];

    for (const lead of selectedLeads) {
      const draft = await generateGroundedDraft({
        profile: state.profile,
        lead,
        documents: state.documents,
        customFocus: body.customFocus || "",
      });

      const compiled = await compileApplicationPdfBundle({
        profile: state.profile,
        documents: state.documents,
        payload: {
          lead,
          draft: {
            subject: draft.subject,
            salutation: draft.salutation,
            paragraphs: draft.paragraphs,
            closing: draft.closing,
          },
          sections: body.sections,
        },
        userId: session.uid,
      });

      const bundleKey = storeBundlePdfBytes(compiled.bytes, "app", session.uid);
      const mailCopy = buildOutreachEmailCopy(state.profile, {
        company: lead.company,
        salutation: draft.salutation,
        jobTitle: lead.jobTitle,
        specialtyNote: lead.specialtyNote,
      });

      const nowIso = new Date().toISOString();
      const existingIdx = updatedApps.findIndex((a) => a.leadId === lead.id && a.status === "draft");

      if (existingIdx !== -1) {
        deleteBundlePdf(updatedApps[existingIdx].bundleKey, session.uid);
      }

      const record: ApplicationRecord = {
        id: existingIdx !== -1 ? updatedApps[existingIdx].id : `app-${crypto.randomUUID().slice(0, 8)}`,
        leadId: lead.id,
        company: lead.company,
        jobTitle: lead.jobTitle,
        recipientEmail: lead.email || "",
        recipientName: lead.contact || "",
        city: lead.city || "",
        sourcePortal: lead.sourcePortal || "AutoAzubi",
        status: "draft",
        emailSubject: mailCopy.subject,
        emailBody: mailCopy.body,
        draft,
        bundleKey,
        bundlePageCount: compiled.pageCount,
        bundleSizeBytes: compiled.sizeBytes,
        underEmailLimit: compiled.underEmailLimit,
        scheduledAt: null,
        sentAt: null,
        deliveryMode: "none",
        providerMessageId: "",
        notes: "",
        createdAt: existingIdx !== -1 ? updatedApps[existingIdx].createdAt : nowIso,
        updatedAt: nowIso,
      };

      if (existingIdx !== -1) {
        updatedApps[existingIdx] = record;
      } else {
        updatedApps.unshift(record);
      }
      generatedNow.push(record);
    }

    writeVaultState(
      {
        ...state,
        applications: updatedApps,
      },
      session.uid
    );

    return NextResponse.json(
      {
        count: generatedNow.length,
        applications: updatedApps,
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Batch tailoring failed" },
      { status: 400 }
    );
  }
}
