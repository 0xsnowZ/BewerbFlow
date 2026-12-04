import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import {
  CandidateProfile,
  DocumentKind,
  ExtractedOcrFacts,
  ExtractedOcrFactsSchema,
  VaultDocument,
} from "@/lib/schemas";

const execFileAsync = promisify(execFile);

export interface TimelineDiagnostic {
  severity: "warning" | "info";
  title: string;
  detail: string;
}

async function runCliTextExtraction(filePath: string, mimeType: string): Promise<{ text: string; engine: "pdftotext" | "tesseract" }> {
  if (mimeType === "application/pdf") {
    try {
      const { stdout } = await execFileAsync("pdftotext", ["-layout", filePath, "-"], {
        timeout: 10000,
        maxBuffer: 4 * 1024 * 1024,
      });
      const clean = (stdout || "").trim();
      if (clean.length >= 45) {
        return { text: clean, engine: "pdftotext" };
      }
    } catch {
      // Fall through to raster OCR if pdftotext fails or yields empty text on scan
    }

    // Rasterize first 2 pages cleanly via pdftoppm then run tesseract
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "bf-ocr-"));
    try {
      const prefix = path.join(tmpDir, "page");
      await execFileAsync("pdftoppm", ["-png", "-f", "1", "-l", "2", "-r", "150", filePath, prefix], {
        timeout: 15000,
      });
      const rendered = fs
        .readdirSync(tmpDir)
        .filter((f) => f.endsWith(".png"))
        .sort();
      let combined = "";
      for (const imgName of rendered.slice(0, 2)) {
        const imgText = await runTesseract(path.join(tmpDir, imgName));
        if (imgText) combined += `\n${imgText}`;
      }
      return { text: combined.trim(), engine: "tesseract" };
    } catch {
      return { text: "", engine: "tesseract" };
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  }

  const imageText = await runTesseract(filePath);
  return { text: imageText.trim(), engine: "tesseract" };
}

async function runTesseract(imgPath: string): Promise<string> {
  for (const langArgs of [["-l", "deu+eng+fra"], ["-l", "eng"], []]) {
    try {
      const { stdout } = await execFileAsync("tesseract", [imgPath, "stdout", ...langArgs], {
        timeout: 12000,
        maxBuffer: 2 * 1024 * 1024,
      });
      return (stdout || "").trim();
    } catch {
      continue;
    }
  }
  return "";
}

export function extractStructuredFactsFromText(
  rawText: string,
  fileName: string,
  engine: "pdftotext" | "tesseract" | "gemini" | "openai" | "manual",
  kindHint?: DocumentKind
): { inferredKind: DocumentKind; facts: ExtractedOcrFacts } {
  const text = (rawText || "").replace(/\s+/g, " ").trim();
  const lower = `${fileName} ${text}`.toLowerCase();

  let inferredKind: DocumentKind = kindHint || "other";
  if (!kindHint || kindHint === "other") {
    if (/(?:telc|goethe|ösd|deutsch\s+[ab][12]|zertifikat)/i.test(lower)) {
      inferredKind = "language_cert";
    } else if (/(?:praktikum|bescheinigung.*praktik|internship)/i.test(lower)) {
      inferredKind = "internship";
    } else if (/(?:notenaufstellung|zeugnis|durchschnitt|module|prüfungen)/i.test(lower)) {
      inferredKind = "transcript";
    } else if (/(?:diplom|qualifikation|fortsetzung|ausbildung|abitur|baccalauréat)/i.test(lower)) {
      inferredKind = "diploma";
    }
  }

  const birthMatch = text.match(/geboren\s+am[:\s]+(\d{2}\.\d{2}\.\d{4})/i);
  const telcScoreMatch = text.match(/(?:summe|total)[:\s]*(\d{2,3}[.,]\d\s*\/\s*300)/i);
  const grade20Match = text.match(/(?:gesamtdurchschnitt|durchschnitt)\s*(?:\/\s*20)?[:\s]*(\d{1,2}[.,]\d{1,2})/i);
  const langMatch = text.match(/\b(telc\s+Deutsch\s+[ABC][12]|Goethe[- ]Zertifikat\s+[ABC][12]|Deutsch\s+[ABC][12])\b/i);
  const rangeMatch = text.match(/vom\s+(\d{2}\.\d{2}\.\d{4})\s+bis(?:\s+zum)?\s+(\d{2}\.\d{2}\.\d{4})/i);
  const yearRangeMatch = text.match(/\b(20\d{2}\s*[\/–-]\s*20\d{2})\b/);

  let institution: string | undefined;
  if (/ista\s+inezgane/i.test(text)) institution = "ISTA Inezgane (OFPPT)";
  else if (/ista.*assaka|assaka.*agadir/i.test(text)) institution = "ISTA Assaka, Agadir (OFPPT)";
  else if (/eris\s*(?:eurl|froid)?/i.test(text)) institution = "ERIS FROID / EURL, Casablanca";
  else if (/telc/i.test(text)) institution = "telc gGmbH / Schulungsinstitut";
  else if (/abdallah\s+ibn\s+yassine/i.test(text)) institution = "Lycée Abdallah Ibn Yassine, Agadir";

  let credentialTitle: string | undefined;
  if (langMatch) credentialTitle = langMatch[1].replace(/\s+/g, " ");
  else if (/fortsetzung\s+der\s+ausbildung/i.test(text)) {
    credentialTitle = "Techniker für gewerbliche Kälte- und Klimatechnik (Fortsetzung)";
  } else if (/qualifikationsdiplom/i.test(text)) {
    credentialTitle = "Qualifikationsdiplom Kälte- und Klimatechnik";
  } else if (/praktikumsbescheinigung/i.test(text)) {
    credentialTitle = "Praktikumsbescheinigung Kälte- und Klimatechnik";
  } else if (/abiturzeugnis|baccalauréat/i.test(text)) {
    credentialTitle = "Abiturzeugnis / Baccalauréat";
  }

  const keywords = Array.from(
    new Set(
      [
        /kälte/i.test(text) ? "Kältetechnik" : "",
        /klima/i.test(text) ? "Klimatechnik" : "",
        /heizung|sanitär|shk/i.test(text) ? "SHK" : "",
        /wartung/i.test(text) ? "Wartung & Instandhaltung" : "",
        /b2/i.test(text) ? "Deutsch B2" : "",
        /iso-norm\s*233|beglaubigte/i.test(text) ? "Beglaubigte Übersetzung" : "",
      ].filter(Boolean)
    )
  );

  const facts = ExtractedOcrFactsSchema.parse({
    engine,
    rawTextPreview: text.slice(0, 600),
    detectedBirthDate: birthMatch ? birthMatch[1] : undefined,
    institution,
    credentialTitle,
    startDate: rangeMatch ? rangeMatch[1] : yearRangeMatch ? yearRangeMatch[1] : undefined,
    endDate: rangeMatch ? rangeMatch[2] : undefined,
    gradeOrScore: telcScoreMatch
      ? telcScoreMatch[1]
      : grade20Match
      ? `${grade20Match[1]} / 20`
      : undefined,
    languageLevel: langMatch ? langMatch[1] : undefined,
    keywords,
    confidence: text.length > 100 ? 0.85 : text.length > 20 ? 0.6 : 0.25,
  });

  return { inferredKind, facts };
}

async function tryCloudVisionOcr(
  fileBuffer: Buffer,
  mimeType: string,
  fileName: string
): Promise<{ text: string; engine: "gemini" | "openai" } | null> {
  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey && (mimeType.startsWith("image/") || mimeType === "application/pdf")) {
    try {
      const b64 = fileBuffer.toString("base64");
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
          geminiKey
        )}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `Transcribe all text from this applicant certificate (${fileName}), including names, dates, scores, grades, and institutions.`,
                  },
                  { inline_data: { mime_type: mimeType, data: b64 } },
                ],
              },
            ],
          }),
        }
      );
      if (res.ok) {
        const json = await res.json();
        const out = json?.candidates?.[0]?.content?.parts?.[0]?.text || "";
        if (out.trim().length > 20) return { text: out.trim(), engine: "gemini" };
      }
    } catch {
      // Fall back to local OCR cleanly
    }
  }

  return null;
}

export async function extractCertificateOcr(
  filePath: string,
  fileBuffer: Buffer,
  mimeType: string,
  fileName: string,
  kindHint?: DocumentKind
): Promise<{ inferredKind: DocumentKind; facts: ExtractedOcrFacts }> {
  if (kindHint === "portrait" || kindHint === "work_photo") {
    return {
      inferredKind: kindHint,
      facts: ExtractedOcrFactsSchema.parse({
        engine: "manual",
        rawTextPreview: kindHint === "work_photo" ? "Praxis-Arbeitsprobe (Foto)" : "Bewerbungsfoto / Portrait",
        keywords: kindHint === "work_photo" ? ["Praxis", "Arbeitsprobe"] : ["Portrait"],
        confidence: 1,
      }),
    };
  }

  const cloud = await tryCloudVisionOcr(fileBuffer, mimeType, fileName);
  if (cloud) {
    return extractStructuredFactsFromText(cloud.text, fileName, cloud.engine, kindHint);
  }

  const cli = await runCliTextExtraction(filePath, mimeType);
  return extractStructuredFactsFromText(cli.text, fileName, cli.engine, kindHint);
}

export function analyzeVaultDiagnostics(
  profile: CandidateProfile,
  documents: VaultDocument[]
): TimelineDiagnostic[] {
  const diagnostics: TimelineDiagnostic[] = [];

  for (const doc of documents) {
    const title = doc.ocr?.credentialTitle || "";
    const inst = doc.ocr?.institution || "";
    if (
      /fortsetzung|ista inezgane/i.test(`${title} ${inst}`) &&
      !profile.activeContinuation.toLowerCase().includes("inezgane")
    ) {
      diagnostics.push({
        severity: "warning",
        title: "Aktive Weiterbildung nicht im Profil eingetragen",
        detail: `Das hochgeladene Dokument "${doc.originalName}" belegt eine Weiterbildung (${title || inst}), die noch in deinem Lebenslauf fehlt.`,
      });
    }
    if (
      doc.ocr?.languageLevel &&
      !profile.germanCert.toLowerCase().includes(doc.ocr.languageLevel.toLowerCase())
    ) {
      diagnostics.push({
        severity: "info",
        title: "Sprachzertifikat erkannt",
        detail: `OCR fand "${doc.ocr.languageLevel}" (${doc.ocr.gradeOrScore || "bestanden"}). Übernimm es direkt ins Profil.`,
      });
    }
  }

  if (!profile.birthDate) {
    diagnostics.push({
      severity: "warning",
      title: "Geburtsdatum fehlt für deutschen Lebenslauf",
      detail: "Deutsche Handwerksbetriebe erwarten ein Geburtsdatum und ggf. den Führerschein-Hinweis im Lebenslauf.",
    });
  }

  if (documents.length === 0) {
    diagnostics.push({
      severity: "info",
      title: "Anlagen-Tresor noch leer",
      detail:
        "Lade deine Zeugnisse (PDF), ein Bewerbungsfoto oder Arbeitsproben-Fotos hoch — BewerbFlow liest Noten/Daten per OCR aus und hängt sie komprimiert (< 4,5 MB) an dein PDF-Paket an.",
    });
  }

  return diagnostics;
}
