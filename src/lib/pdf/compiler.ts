import { PDFDocument, PDFFont, PDFPage, rgb, StandardFonts } from "pdf-lib";
import {
  extractApplicantCity,
  formatDin5008Date,
  inferTargetYear,
  parseStructuredCvData,
} from "@/lib/bewerbung/quality";
import {
  CandidateProfile,
  PdfCompileRequest,
  VaultDocument,
} from "@/lib/schemas";
import { readStoredFileBytes } from "@/lib/storage/repository";

const A4_WIDTH = 595.28;
const A4_HEIGHT = 841.89;
const MARGIN_X = 54;
const MAX_EMAIL_BYTES = Math.round(4.5 * 1024 * 1024);

/** Keep characters within WinAnsiEncoding supported by PDF StandardFonts. */
export function toWinAnsiSafe(input: string): string {
  return (input || "")
    .replace(/[“”„]/g, '"')
    .replace(/[’‘‚]/g, "'")
    .replace(/[–—]/g, "-")
    .replace(/•/g, "-")
    .replace(/→/g, "->")
    .replace(/✓/g, "[OK]")
    .replace(/€/g, "EUR")
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, " ")
    .trim();
}

function wrapLines(font: PDFFont, text: string, size: number, maxWidth: number): string[] {
  const safe = toWinAnsiSafe(text);
  const words = safe.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const w of words) {
    const candidate = current ? `${current} ${w}` : w;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawLines(
  page: PDFPage,
  lines: string[],
  x: number,
  startY: number,
  font: PDFFont,
  size: number,
  lineHeight: number,
  color = rgb(0.16, 0.16, 0.18)
): number {
  let y = startY;
  for (const line of lines) {
    if (y < 46) break;
    page.drawText(line, { x, y, size, font, color });
    y -= lineHeight;
  }
  return y;
}

async function embedOptionalImage(doc: PDFDocument, storageKey: string, mimeType: string, userId?: string) {
  const bytes = readStoredFileBytes(storageKey, userId);
  if (!bytes) return null;
  if (mimeType === "image/png") return doc.embedPng(bytes).catch(() => null);
  if (mimeType === "image/jpeg") return doc.embedJpg(bytes).catch(() => null);
  return null;
}

export interface AttachmentSizeStat {
  name: string;
  sizeBytes: number;
  pageCount: number;
}

export interface CompiledPdfResult {
  bytes: Uint8Array;
  pageCount: number;
  sizeBytes: number;
  underEmailLimit: boolean;
  mergedDocumentNames: string[];
  attachmentSizes: AttachmentSizeStat[];
}

export async function compileApplicationPdfBundle({
  profile,
  documents,
  payload,
  userId,
}: {
  profile: CandidateProfile;
  documents: VaultDocument[];
  payload: PdfCompileRequest;
  userId?: string;
}): Promise<CompiledPdfResult> {
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(toWinAnsiSafe(`Bewerbung - ${profile.fullName} - ${payload.lead.company}`));
  pdfDoc.setAuthor(toWinAnsiSafe(profile.fullName));
  pdfDoc.setCreator("BewerbFlow German Application Studio");

  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontItalic = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);

  const ink = rgb(0.05, 0.05, 0.06);
  const softInk = rgb(0.22, 0.22, 0.24);
  const mute = rgb(0.45, 0.44, 0.41);
  const paper = rgb(0.94, 0.93, 0.91);
  const sage = rgb(0.75, 0.84, 0.56);
  const sageDark = rgb(0.36, 0.47, 0.22);
  const lineColor = rgb(0.85, 0.84, 0.79);

  const portraitDoc = documents.find((d) => d.kind === "portrait");
  const embeddedPortrait = portraitDoc
    ? await embedOptionalImage(pdfDoc, portraitDoc.storageKey, portraitDoc.mimeType, userId)
    : null;

  const includeIdsSet = payload.includeDocumentIds ? new Set(payload.includeDocumentIds) : null;
  const activeCertificates = documents.filter(
    (d) =>
      d.kind !== "portrait" &&
      d.kind !== "work_photo" &&
      (includeIdsSet ? includeIdsSet.has(d.id) : d.includeInBundle)
  );
  const workPhotos = documents.filter(
    (d) => d.kind === "work_photo" && (includeIdsSet ? includeIdsSet.has(d.id) : d.includeInBundle)
  );

  const targetYear = inferTargetYear(profile.targetProfession, payload.lead.jobTitle);
  const dateStr = formatDin5008Date();
  const applicantCity = extractApplicantCity(profile.address);

  // 1. DECKBLATT
  if (payload.sections.deckblatt) {
    const page = pdfDoc.addPage([A4_WIDTH, A4_HEIGHT]);
    page.drawRectangle({ x: 0, y: A4_HEIGHT - 190, width: A4_WIDTH, height: 190, color: paper });
    page.drawRectangle({ x: MARGIN_X, y: A4_HEIGHT - 54, width: 132, height: 20, color: sage });
    page.drawText(toWinAnsiSafe(`BEWERBUNGSMAPPE ${targetYear}`), {
      x: MARGIN_X + 9,
      y: A4_HEIGHT - 47,
      size: 8.5,
      font: fontBold,
      color: sageDark,
    });

    page.drawText(toWinAnsiSafe(profile.fullName.toUpperCase()), {
      x: MARGIN_X,
      y: A4_HEIGHT - 96,
      size: 26,
      font: fontBold,
      color: ink,
    });

    const roleLines = wrapLines(
      fontRegular,
      `Bewerbung: ${payload.lead.jobTitle.replace(/\s*\(m\/w\/d\)\s*/gi, "")}`,
      12.5,
      350
    );
    drawLines(page, roleLines, MARGIN_X, A4_HEIGHT - 122, fontRegular, 12.5, 17, softInk);

    if (embeddedPortrait) {
      const dims = embeddedPortrait.scaleToFit(102, 130);
      page.drawImage(embeddedPortrait, {
        x: A4_WIDTH - MARGIN_X - dims.width,
        y: A4_HEIGHT - 165,
        width: dims.width,
        height: dims.height,
      });
    }

    // Target company box
    page.drawRectangle({
      x: MARGIN_X,
      y: A4_HEIGHT - 330,
      width: A4_WIDTH - MARGIN_X * 2,
      height: 92,
      color: rgb(0.97, 0.96, 0.94),
      borderColor: lineColor,
      borderWidth: 1,
    });
    page.drawText("ZIELUNTERNEHMEN", {
      x: MARGIN_X + 18,
      y: A4_HEIGHT - 260,
      size: 8.5,
      font: fontBold,
      color: mute,
    });
    page.drawText(toWinAnsiSafe(payload.lead.company), {
      x: MARGIN_X + 18,
      y: A4_HEIGHT - 280,
      size: 15,
      font: fontBold,
      color: ink,
    });
    const addrText = [payload.lead.street, `${payload.lead.plz} ${payload.lead.city}`.trim()]
      .filter(Boolean)
      .join(" · ");
    page.drawText(toWinAnsiSafe(addrText || payload.lead.email), {
      x: MARGIN_X + 18,
      y: A4_HEIGHT - 299,
      size: 10.5,
      font: fontRegular,
      color: softInk,
    });
    if (payload.lead.contact) {
      page.drawText(toWinAnsiSafe(`Ansprechpartner: ${payload.lead.contact}`), {
        x: MARGIN_X + 18,
        y: A4_HEIGHT - 316,
        size: 9.5,
        font: fontBold,
        color: sageDark,
      });
    }

    // Footer 2 columns: Anlagen & Kontakt
    page.drawLine({
      start: { x: MARGIN_X, y: 240 },
      end: { x: A4_WIDTH - MARGIN_X, y: 240 },
      thickness: 1,
      color: lineColor,
    });
    page.drawText("ANLAGENVERZEICHNIS", { x: MARGIN_X, y: 215, size: 9, font: fontBold, color: mute });
    const attachmentLabels = [
      payload.sections.anschreibe ? "- Motivationsschreiben (Anschreiben)" : "",
      payload.sections.lebenslauf ? "- Tabellarischer Lebenslauf" : "",
      ...activeCertificates.map((c) => `- ${c.originalName}`),
      payload.sections.arbeitsproben ? "- Arbeitsproben & Praxiseinblicke" : "",
    ].filter(Boolean);
    drawLines(page, attachmentLabels.slice(0, 8), MARGIN_X, 195, fontRegular, 10, 16, softInk);

    const col2X = 335;
    page.drawText("KONTAKT", { x: col2X, y: 215, size: 9, font: fontBold, color: mute });
    drawLines(
      page,
      [profile.address, profile.phone, profile.email, profile.drivingLicense ? `Führerschein ${profile.drivingLicense}` : ""]
        .filter(Boolean)
        .map(toWinAnsiSafe),
      col2X,
      195,
      fontRegular,
      10,
      16,
      softInk
    );
  }

  // 2. DIN 5008 FORM B MOTIVATIONSSCHREIBEN
  if (payload.sections.anschreibe) {
    const page = pdfDoc.addPage([A4_WIDTH, A4_HEIGHT]);

    // Subtle DIN 5008 Form B fold marks (105 mm / 210 mm) & punch mark (148.5 mm)
    for (const mmFromTop of [105, 210]) {
      const yMark = A4_HEIGHT - mmFromTop * 2.83465;
      page.drawLine({ start: { x: 10, y: yMark }, end: { x: 22, y: yMark }, thickness: 0.5, color: lineColor });
    }
    const yPunch = A4_HEIGHT - 148.5 * 2.83465;
    page.drawLine({ start: { x: 8, y: yPunch }, end: { x: 26, y: yPunch }, thickness: 0.7, color: mute });

    // Sender block top
    page.drawText(toWinAnsiSafe(profile.fullName), {
      x: MARGIN_X,
      y: A4_HEIGHT - 52,
      size: 14,
      font: fontBold,
      color: ink,
    });
    page.drawText(
      toWinAnsiSafe(`${profile.address}  |  ${profile.phone}  |  ${profile.email}`),
      { x: MARGIN_X, y: A4_HEIGHT - 70, size: 8.5, font: fontRegular, color: mute }
    );
    page.drawLine({
      start: { x: MARGIN_X, y: A4_HEIGHT - 80 },
      end: { x: A4_WIDTH - MARGIN_X, y: A4_HEIGHT - 80 },
      thickness: 0.9,
      color: lineColor,
    });

    // DIN 5008 Ruecksendeangabe + Recipient block
    const recTopY = A4_HEIGHT - 114;
    page.drawText(toWinAnsiSafe(`${profile.fullName} · ${profile.address}`), {
      x: MARGIN_X,
      y: recTopY,
      size: 7.5,
      font: fontRegular,
      color: mute,
    });
    page.drawLine({
      start: { x: MARGIN_X, y: recTopY - 4 },
      end: { x: MARGIN_X + 215, y: recTopY - 4 },
      thickness: 0.5,
      color: lineColor,
    });

    const recLines = [
      payload.lead.company,
      payload.lead.contact || "",
      payload.lead.street || "",
      `${payload.lead.plz} ${payload.lead.city}`.trim(),
    ].filter(Boolean);
    drawLines(page, recLines.map(toWinAnsiSafe), MARGIN_X, recTopY - 18, fontRegular, 10, 14.5, softInk);

    // DIN 5008 Top-Right Info Block
    const infoX = A4_WIDTH - MARGIN_X - 155;
    drawLines(
      page,
      [
        toWinAnsiSafe(`${applicantCity}, ${dateStr}`),
        toWinAnsiSafe(`Tel.: ${profile.phone}`),
        toWinAnsiSafe(profile.email),
      ],
      infoX,
      recTopY - 6,
      fontRegular,
      9,
      14,
      mute
    );

    // Subject (Betreff)
    let cursorY = A4_HEIGHT - 224;
    const subjLines = wrapLines(fontBold, payload.draft.subject, 11.5, A4_WIDTH - MARGIN_X * 2);
    cursorY = drawLines(page, subjLines, MARGIN_X, cursorY, fontBold, 11.5, 16, ink);

    cursorY -= 16;
    page.drawText(toWinAnsiSafe(payload.draft.salutation), {
      x: MARGIN_X,
      y: cursorY,
      size: 10.5,
      font: fontBold,
      color: ink,
    });
    cursorY -= 20;

    for (const para of payload.draft.paragraphs) {
      const wrapped = wrapLines(fontRegular, para, 10.2, A4_WIDTH - MARGIN_X * 2);
      cursorY = drawLines(page, wrapped, MARGIN_X, cursorY, fontRegular, 10.2, 15, softInk);
      cursorY -= 9;
    }

    const closeLines = wrapLines(fontRegular, payload.draft.closing, 10.2, A4_WIDTH - MARGIN_X * 2);
    cursorY = drawLines(page, closeLines, MARGIN_X, cursorY, fontRegular, 10.2, 15, softInk);

    cursorY -= 16;
    page.drawText(toWinAnsiSafe("Mit freundlichen Grüßen"), {
      x: MARGIN_X,
      y: cursorY,
      size: 10.5,
      font: fontRegular,
      color: softInk,
    });
    cursorY -= 22;
    page.drawText(toWinAnsiSafe(profile.fullName), {
      x: MARGIN_X,
      y: cursorY,
      size: 13,
      font: fontItalic,
      color: ink,
    });

    // DIN 5008 Anlagenvermerk footer
    const anlagenSummary = [
      payload.sections.lebenslauf ? "Lebenslauf" : "",
      activeCertificates.length > 0 ? `${activeCertificates.length} Nachweise` : "Zeugnisse",
      payload.sections.arbeitsproben ? "Arbeitsproben" : "",
    ]
      .filter(Boolean)
      .join(", ");
    page.drawText(toWinAnsiSafe(`Anlagen: ${anlagenSummary}`), {
      x: MARGIN_X,
      y: 44,
      size: 8.5,
      font: fontBold,
      color: mute,
    });
  }

  // 3. TABELLARISCHER 2-SPALTEN LEBENSLAUF
  if (payload.sections.lebenslauf) {
    const page = pdfDoc.addPage([A4_WIDTH, A4_HEIGHT]);
    const { experienceRows, educationRows } = parseStructuredCvData(profile, documents);

    page.drawText(toWinAnsiSafe(profile.fullName), {
      x: MARGIN_X,
      y: A4_HEIGHT - 56,
      size: 20,
      font: fontBold,
      color: ink,
    });
    page.drawText(
      toWinAnsiSafe(
        `Tabellarischer Lebenslauf  |  Geb. ${profile.birthDate || "-"}  |  ${profile.nationality || ""}`
      ),
      { x: MARGIN_X, y: A4_HEIGHT - 76, size: 9.5, font: fontBold, color: sageDark }
    );
    page.drawText(
      toWinAnsiSafe(
        `${profile.address}  ·  ${profile.phone}  ·  ${profile.email}${profile.drivingLicense ? `  ·  Führerschein ${profile.drivingLicense}` : ""}`
      ),
      { x: MARGIN_X, y: A4_HEIGHT - 92, size: 8.5, font: fontRegular, color: mute }
    );

    if (embeddedPortrait) {
      const dims = embeddedPortrait.scaleToFit(62, 78);
      page.drawImage(embeddedPortrait, {
        x: A4_WIDTH - MARGIN_X - dims.width,
        y: A4_HEIGHT - 96,
        width: dims.width,
        height: dims.height,
      });
    }

    page.drawLine({
      start: { x: MARGIN_X, y: A4_HEIGHT - 108 },
      end: { x: A4_WIDTH - MARGIN_X, y: A4_HEIGHT - 108 },
      thickness: 1,
      color: lineColor,
    });

    let y = A4_HEIGHT - 134;
    const colDateW = 122;
    const colBodyX = MARGIN_X + colDateW + 14;
    const colBodyW = A4_WIDTH - MARGIN_X - colBodyX;

    const drawSectionHeader = (title: string) => {
      page.drawText(toWinAnsiSafe(title.toUpperCase()), { x: MARGIN_X, y, size: 9, font: fontBold, color: sageDark });
      page.drawLine({
        start: { x: MARGIN_X + 130, y: y + 3 },
        end: { x: A4_WIDTH - MARGIN_X, y: y + 3 },
        thickness: 0.6,
        color: lineColor,
      });
      y -= 18;
    };

    const drawTabularRow = (period: string, title: string, detail?: string) => {
      if (y < 95) return;
      const periodLines = wrapLines(fontBold, period, 9, colDateW);
      drawLines(page, periodLines, MARGIN_X, y, fontBold, 9, 13, mute);

      const titleLines = wrapLines(fontBold, title, 10, colBodyW);
      let nextY = drawLines(page, titleLines, colBodyX, y, fontBold, 10, 14, ink);
      if (detail) {
        const detailLines = wrapLines(fontRegular, detail, 9.5, colBodyW);
        nextY = drawLines(page, detailLines, colBodyX, nextY, fontRegular, 9.5, 13.5, softInk);
      }
      y = Math.min(nextY, y - periodLines.length * 13) - 8;
    };

    if (experienceRows.length > 0) {
      drawSectionHeader("Berufspraxis");
      for (const row of experienceRows) {
        drawTabularRow(row.period, `${row.title} (${row.institution})`, row.detail);
      }
      y -= 8;
    }

    if (educationRows.length > 0) {
      drawSectionHeader("Bildung & Zertifikate");
      for (const row of educationRows) {
        drawTabularRow(row.period, row.title, [row.institution, row.detail].filter(Boolean).join(" · "));
      }
      y -= 8;
    }

    drawSectionHeader("Kompetenzen");
    if (profile.skills.length > 0) {
      drawTabularRow("Fachkompetenz", profile.skills.join("  ·  "));
      y -= 4;
    }

    drawSectionHeader("Sprachen & Mobilität");
    const langText = profile.languages.map((l) => `${l.name}: ${l.level}`).join("  ·  ");
    drawTabularRow("Sprachkenntnisse", langText, profile.drivingLicense ? `Führerschein ${profile.drivingLicense}` : undefined);

    // Ort, Datum + Signature Footer
    page.drawLine({
      start: { x: MARGIN_X, y: 66 },
      end: { x: A4_WIDTH - MARGIN_X, y: 66 },
      thickness: 0.7,
      color: lineColor,
    });
    page.drawText(toWinAnsiSafe(`${applicantCity}, ${dateStr}`), {
      x: MARGIN_X,
      y: 44,
      size: 9,
      font: fontRegular,
      color: mute,
    });
    page.drawText(toWinAnsiSafe(profile.fullName), {
      x: MARGIN_X + 180,
      y: 44,
      size: 11,
      font: fontItalic,
      color: ink,
    });
    page.drawText("Seite 1 / 1", {
      x: A4_WIDTH - MARGIN_X - 48,
      y: 44,
      size: 8.5,
      font: fontBold,
      color: sageDark,
    });
  }

  // 4. ARBEITSPROBEN
  if (payload.sections.arbeitsproben) {
    const page = pdfDoc.addPage([A4_WIDTH, A4_HEIGHT]);
    page.drawText("PRAXISNACHWEIS & ARBEITSPROBEN", {
      x: MARGIN_X,
      y: A4_HEIGHT - 58,
      size: 16,
      font: fontBold,
      color: ink,
    });
    page.drawText(toWinAnsiSafe(`${profile.fullName} · ${profile.targetProfession}`), {
      x: MARGIN_X,
      y: A4_HEIGHT - 78,
      size: 10,
      font: fontRegular,
      color: mute,
    });

    if (workPhotos.length > 0) {
      const cols = 2;
      const boxW = (A4_WIDTH - MARGIN_X * 2 - 18) / cols;
      const boxH = 220;
      for (let i = 0; i < Math.min(workPhotos.length, 4); i++) {
        const photo = workPhotos[i];
        const col = i % cols;
        const row = Math.floor(i / cols);
        const bx = MARGIN_X + col * (boxW + 18);
        const by = A4_HEIGHT - 120 - (row + 1) * boxH - row * 42;
        const img = await embedOptionalImage(pdfDoc, photo.storageKey, photo.mimeType, userId);
        if (img) {
          const scaled = img.scaleToFit(boxW, boxH);
          page.drawImage(img, { x: bx, y: by + (boxH - scaled.height) / 2, width: scaled.width, height: scaled.height });
        }
        page.drawText(toWinAnsiSafe(photo.caption || photo.originalName), {
          x: bx,
          y: by - 16,
          size: 9.5,
          font: fontBold,
          color: softInk,
        });
      }
    } else {
      const defaults = [
        "1. Rohbau-Lüftungskanal Montage: Verlegung isolierter Flexrohre & Deckendurchführung (PSA).",
        "2. Split-Klimagerät Außenmontage: Fassadenbefestigung & Kältemittelleitungen.",
        "3. Flachdach-Lüftungsaggregat: Verzinkter Kanalbogen & wetterfeste Dachabdichtung.",
      ].map(toWinAnsiSafe);
      drawLines(page, defaults, MARGIN_X, A4_HEIGHT - 124, fontRegular, 10.5, 22, softInk);
    }
  }

  // 5. MERGED UPLOADED CERTIFICATES / PDFS
  const mergedDocumentNames: string[] = [];
  const attachmentSizes: AttachmentSizeStat[] = [];
  for (const cert of activeCertificates) {
    const fileBytes = readStoredFileBytes(cert.storageKey, userId);
    if (!fileBytes) continue;

    if (cert.mimeType === "application/pdf") {
      try {
        const srcDoc = await PDFDocument.load(fileBytes, { ignoreEncryption: true });
        const copied = await pdfDoc.copyPages(srcDoc, srcDoc.getPageIndices());
        for (const p of copied) pdfDoc.addPage(p);
        mergedDocumentNames.push(cert.originalName);
        attachmentSizes.push({
          name: cert.originalName,
          sizeBytes: fileBytes.byteLength,
          pageCount: copied.length,
        });
      } catch {
        // Skip corrupt PDFs gracefully rather than crashing full bundle
      }
    } else if (cert.mimeType === "image/png" || cert.mimeType === "image/jpeg") {
      const img =
        cert.mimeType === "image/png"
          ? await pdfDoc.embedPng(fileBytes).catch(() => null)
          : await pdfDoc.embedJpg(fileBytes).catch(() => null);
      if (img) {
        const certPage = pdfDoc.addPage([A4_WIDTH, A4_HEIGHT]);
        const scaled = img.scaleToFit(A4_WIDTH - MARGIN_X * 2, A4_HEIGHT - 120);
        certPage.drawImage(img, {
          x: (A4_WIDTH - scaled.width) / 2,
          y: (A4_HEIGHT - scaled.height) / 2 + 12,
          width: scaled.width,
          height: scaled.height,
        });
        certPage.drawText(toWinAnsiSafe(`Anlage: ${cert.originalName}`), {
          x: MARGIN_X,
          y: 28,
          size: 8.5,
          font: fontRegular,
          color: mute,
        });
        mergedDocumentNames.push(cert.originalName);
        attachmentSizes.push({
          name: cert.originalName,
          sizeBytes: fileBytes.byteLength,
          pageCount: 1,
        });
      }
    }
  }

  const savedBytes = await pdfDoc.save({ useObjectStreams: true });
  return {
    bytes: savedBytes,
    pageCount: pdfDoc.getPageCount(),
    sizeBytes: savedBytes.byteLength,
    underEmailLimit: savedBytes.byteLength <= MAX_EMAIL_BYTES,
    mergedDocumentNames,
    attachmentSizes,
  };
}
