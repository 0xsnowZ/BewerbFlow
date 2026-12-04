import nodemailer from "nodemailer";
import { ApplicationRecord, CandidateProfile } from "@/lib/schemas";

export function buildOutreachEmailCopy(
  profile: CandidateProfile,
  lead: { company: string; salutation: string; jobTitle: string; specialtyNote?: string }
): { subject: string; body: string } {
  const roleClean = lead.jobTitle.replace(/\s*\(m\/w\/d\)\s*/gi, "").trim();
  const subject = `Bewerbung: ${roleClean} – ${profile.fullName}`;
  const highlights = [
    profile.vocationalDiploma ? `• Fachliche Vorbildung: ${profile.vocationalDiploma}` : "",
    profile.activeContinuation ? `• Laufende Weiterbildung: ${profile.activeContinuation}` : "",
    profile.internship ? `• Betriebspraxis: ${profile.internship}` : "",
    profile.germanCert ? `• Deutschkenntnisse: ${profile.germanCert}` : "",
    profile.drivingLicense ? `• Mobilität: Führerschein ${profile.drivingLicense}` : "",
  ].filter(Boolean);

  const hookLine = lead.specialtyNote
    ? `Mit Blick auf den Schwerpunkt Ihres Teams (${lead.specialtyNote}) sende ich Ihnen heute meine vollständige Bewerbung um den Ausbildungsplatz als ${roleClean} bei ${lead.company}.`
    : `anbei sende ich Ihnen meine vollständigen Bewerbungsunterlagen für die Ausbildung als ${roleClean} in Ihrem Betrieb ${lead.company}.`;

  const body = [
    lead.salutation || "Sehr geehrte Damen und Herren,",
    "",
    hookLine,
    "",
    "Kurzüberblick meiner geprüften Nachweise:",
    ...highlights.slice(0, 4),
    "",
    "Im angehängten PDF finden Sie Deckblatt, persönliches Motivationsschreiben, tabellarischen Lebenslauf, meine beglaubigten Zeugnisse sowie praktische Arbeitsproben. Über eine Einladung zu einem Gespräch oder Probearbeiten freue ich mich sehr.",
    "",
    "Mit freundlichen Grüßen",
    profile.fullName,
    `${profile.phone} | ${profile.email}`,
  ].join("\n");

  return { subject, body };
}

export interface EmailDispatchResult {
  deliveryMode: "smtp" | "gmail-oauth" | "preview-simulated";
  providerMessageId: string;
  mimeSizeBytes: number;
}

export async function dispatchApplicationEmail({
  profile,
  application,
  pdfBytes,
  gmailAccessToken,
}: {
  profile: CandidateProfile;
  application: ApplicationRecord;
  pdfBytes: Buffer;
  gmailAccessToken?: string;
}): Promise<EmailDispatchResult> {
  if (!application.recipientEmail) {
    throw new Error(`Keine Empfänger-E-Mail für ${application.company} vorhanden.`);
  }

  const safeCompany = application.company.replace(/[^a-zA-Z0-9_-]+/g, "_").slice(0, 40);
  const safeName = profile.fullName.replace(/[^a-zA-Z0-9_-]+/g, "_").slice(0, 28);
  const attachmentName = `Bewerbung_${safeName}_${safeCompany}.pdf`;

  const fromAddress = process.env.SMTP_FROM || profile.email;
  const mailOptions = {
    from: `"${profile.fullName}" <${fromAddress}>`,
    replyTo: profile.email,
    to: application.recipientEmail,
    subject: application.emailSubject,
    text: application.emailBody,
    attachments: [
      {
        filename: attachmentName,
        content: pdfBytes,
        contentType: "application/pdf",
      },
    ],
  };

  // Mode 1: Real Gmail OAuth API send (user-authenticated)
  if (gmailAccessToken) {
    const streamTx = nodemailer.createTransport({ streamTransport: true, buffer: true });
    const rawResult = await streamTx.sendMail(mailOptions);
    const rawMime = rawResult.message as Buffer;
    const encodedRaw = rawMime
      .toString("base64")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");

    const res = await fetch(
      "https://gmail.googleapis.com/gmail/v1/users/me/messages/send",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${gmailAccessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ raw: encodedRaw }),
      }
    );
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Gmail OAuth Versand fehlgeschlagen (${res.status}): ${errText.slice(0, 160)}`);
    }
    const json = (await res.json()) as { id?: string };
    return {
      deliveryMode: "gmail-oauth",
      providerMessageId: json.id || `gmail-${Date.now()}`,
      mimeSizeBytes: rawMime.byteLength,
    };
  }

  // Mode 2: Real SMTP Transport when configured
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    const tx = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || "587"),
      secure: Number(process.env.SMTP_PORT || "587") === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
    const info = await tx.sendMail(mailOptions);
    return {
      deliveryMode: "smtp",
      providerMessageId: info.messageId || `smtp-${Date.now()}`,
      mimeSizeBytes: pdfBytes.byteLength,
    };
  }

  // Mode 3: Local Safe MIME Verification Preview (when no SMTP/OAuth configured yet)
  const previewTx = nodemailer.createTransport({ streamTransport: true, buffer: true });
  const built = await previewTx.sendMail(mailOptions);
  return {
    deliveryMode: "preview-simulated",
    providerMessageId: built.messageId || `sim-${Date.now().toString(36)}`,
    mimeSizeBytes: (built.message as Buffer).byteLength,
  };
}
