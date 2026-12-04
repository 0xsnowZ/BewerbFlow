import {
  ApplicationDraft,
  CandidateProfile,
  TargetLead,
  VaultDocument,
} from "@/lib/schemas";

export interface StructuredCvRow {
  period: string;
  title: string;
  institution: string;
  detail?: string;
  badge?: string;
}

export interface QualityCheckItem {
  id: string;
  labelDe: string;
  labelEn: string;
  labelAr: string;
  passed: boolean;
  score: number;
  maxScore: number;
  hint: string;
}

export interface ApplicationQualityReport {
  totalScore: number;
  gradeLabel: "Exzellent" | "Gut" | "Überarbeiten";
  wordCount: number;
  estimatedLetterPages: 1 | 2;
  checks: QualityCheckItem[];
}

export function inferTargetYear(targetProfession?: string, jobTitle?: string): string {
  const combined = `${jobTitle || ""} ${targetProfession || ""}`;
  const match = combined.match(/\b(202[6-9]|203\d)\b/);
  if (match) return match[1];
  const now = new Date();
  return String(now.getMonth() >= 7 ? now.getFullYear() + 1 : now.getFullYear());
}

export function formatDin5008Date(date = new Date()): string {
  return date.toLocaleDateString("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function extractApplicantCity(address?: string): string {
  const clean = (address || "").trim();
  if (!clean) return "Deutschland";
  const parts = clean
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length >= 2 && /marokko|morocco|tunesien|ägypten|algerien|deutschland/i.test(parts[parts.length - 1])) {
    return parts[parts.length - 2].replace(/^\d{4,5}\s+/, "");
  }
  return parts[0].replace(/^\d{4,5}\s+/, "") || "Deutschland";
}

export function parseStructuredCvData(
  profile: CandidateProfile,
  documents: VaultDocument[] = []
): {
  experienceRows: StructuredCvRow[];
  educationRows: StructuredCvRow[];
} {
  const experienceRows: StructuredCvRow[] = [];
  if (profile.internship) {
    const parenMatch = profile.internship.match(/\(([^)]+)\)/);
    const cleanedTitle = profile.internship
      .replace(/\([^)]+\)/g, "")
      .replace(/\s+—\s+/, " — ")
      .replace(/\s{2,}/g, " ")
      .trim();
    const [head, detail] = cleanedTitle.split(/\s+[—–-]\s+/);
    experienceRows.push({
      period: parenMatch ? parenMatch[1] : "Praxisphase",
      title: head || profile.internship,
      institution: "Betriebspraktikum",
      detail: detail || undefined,
    });
  }

  for (const doc of documents) {
    if (doc.kind === "internship" && doc.includeInBundle && doc.ocr?.institution) {
      const exists = experienceRows.some((r) =>
        `${r.title} ${r.institution}`.toLowerCase().includes(doc.ocr!.institution!.toLowerCase().split(" ")[0])
      );
      if (!exists) {
        experienceRows.push({
          period: [doc.ocr.startDate, doc.ocr.endDate].filter(Boolean).join(" – ") || "Praktikum",
          title: doc.ocr.credentialTitle || "Betriebliches Praktikum",
          institution: doc.ocr.institution,
          badge: "OCR",
        });
      }
    }
  }

  const educationRows: StructuredCvRow[] = [];
  if (profile.activeContinuation) {
    const paren = profile.activeContinuation.match(/\(([^)]+)\)/);
    const sinceMatch = profile.activeContinuation.match(/seit\s+(\d{2}\.\d{4})/i);
    educationRows.push({
      period: sinceMatch ? `seit ${sinceMatch[1]}` : "laufend",
      title: profile.activeContinuation.replace(/\([^)]+\)/g, "").trim(),
      institution: paren ? paren[1].replace(/,\s*seit\s+\d{2}\.\d{4}/i, "").trim() : "Weiterbildung",
      badge: "Aktiv",
    });
  }

  if (profile.germanCert) {
    const paren = profile.germanCert.match(/\(([^)]+)\)/);
    educationRows.push({
      period: "Sprachnachweis",
      title: profile.germanCert.replace(/\([^)]+\)/g, "").trim(),
      institution: "Zertifizierte Deutschkenntnisse",
      detail: paren ? paren[1] : undefined,
    });
  }

  if (profile.vocationalDiploma) {
    const paren = profile.vocationalDiploma.match(/\(([^)]+)\)/);
    educationRows.push({
      period: "Abschluss 06/2025",
      title: profile.vocationalDiploma.replace(/\([^)]+\)/g, "").trim(),
      institution: "Berufliche Qualifikation",
      detail: paren ? paren[1] : undefined,
    });
  }

  for (const doc of documents) {
    if (
      (doc.kind === "diploma" || doc.kind === "transcript" || doc.kind === "language_cert") &&
      doc.includeInBundle &&
      doc.ocr?.credentialTitle
    ) {
      const needle = doc.ocr.credentialTitle.toLowerCase().slice(0, 14);
      const duplicate = educationRows.some((r) => r.title.toLowerCase().includes(needle));
      if (!duplicate) {
        educationRows.push({
          period: [doc.ocr.startDate, doc.ocr.endDate].filter(Boolean).join(" – ") || "Nachweis",
          title: doc.ocr.credentialTitle,
          institution: doc.ocr.institution || doc.originalName,
          detail: doc.ocr.gradeOrScore ? `Ergebnis: ${doc.ocr.gradeOrScore}` : undefined,
          badge: "OCR",
        });
      }
    }
  }

  return { experienceRows, educationRows };
}

export function evaluateApplicationQuality({
  profile,
  lead,
  draft,
  documents = [],
  bundleSizeBytes,
}: {
  profile: CandidateProfile;
  lead: TargetLead;
  draft: Pick<ApplicationDraft, "subject" | "salutation" | "paragraphs" | "closing" | "grammarFixesApplied" | "hallucinationWarnings">;
  documents?: VaultDocument[];
  bundleSizeBytes?: number;
}): ApplicationQualityReport {
  const bodyText = [...draft.paragraphs, draft.closing].join(" ");
  const fullText = `${draft.subject} ${draft.salutation} ${bodyText}`;
  const words = bodyText.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const estimatedLetterPages: 1 | 2 = wordCount <= 315 && bodyText.length <= 2150 ? 1 : 2;

  const hasContactName = Boolean(lead.contact && lead.contact.trim().length > 2);
  const usesGenericSalutation = /sehr geehrte damen und herren/i.test(draft.salutation);
  const salutationValid = /,$/.test(draft.salutation.trim()) && (!hasContactName || !usesGenericSalutation);

  const hasCliche = /\bmit\s+gro(?:ß|ss)em\s+interesse\b|\bhiermit\s+bewerbe\s+ich\s+mich\b/i.test(bodyText);
  const hasGrammarFlaw = /\b(?:anchreiben|lebnslauf|ausbildunzum|agadirr|geschic|gruessen|fuehrerschein)\b/i.test(fullText);

  const companyTokens = lead.company
    .toLowerCase()
    .split(/[^a-zäöüß0-9]+/)
    .filter((w) => w.length >= 4);
  const mentionsCompany = companyTokens.some((tok) => bodyText.toLowerCase().includes(tok));
  const mentionsCityOrSpec =
    (lead.city && bodyText.toLowerCase().includes(lead.city.toLowerCase())) ||
    (lead.specialtyNote &&
      lead.specialtyNote
        .toLowerCase()
        .split(/\s+/)
        .some((w) => w.length >= 6 && bodyText.toLowerCase().includes(w)));

  const hasRelocationOrLang =
    /\b(?:vor\s+ort|umzug|verfügbar|ab\s+ausbildungsbeginn|berufsschule|deutsch\s+[bc][12]|telc)\b/i.test(bodyText);

  const noHallucinations = (draft.hallucinationWarnings || []).length === 0;
  const sizeOk = typeof bundleSizeBytes === "number" ? bundleSizeBytes <= 4.5 * 1024 * 1024 : true;
  const hasProfileEvidence = Boolean(profile.vocationalDiploma || profile.internship || documents.length > 0);

  const checks: QualityCheckItem[] = [
    {
      id: "din-length",
      labelDe: "DIN 5008 Seitenlimit (1 A4-Seite)",
      labelEn: "DIN 5008 1-page fit",
      labelAr: "تناسب الصفحة الواحدة DIN 5008",
      passed: estimatedLetterPages === 1 && wordCount >= 110,
      score: estimatedLetterPages === 1 && wordCount >= 110 ? 20 : estimatedLetterPages === 1 ? 12 : 6,
      maxScore: 20,
      hint: `${wordCount} Wörter / ${bodyText.length} Zeichen (Ideal: 140–280 Wörter)`,
    },
    {
      id: "salutation",
      labelDe: "Personalisierte Anrede",
      labelEn: "Named HR salutation",
      labelAr: "مخاطبة مسؤول التوظيف بالاسم",
      passed: salutationValid,
      score: salutationValid ? 20 : 8,
      maxScore: 20,
      hint: hasContactName && usesGenericSalutation
        ? `Kontakt "${lead.contact}" im Lead vorhanden, aber Anrede ist generisch.`
        : draft.salutation,
    },
    {
      id: "style-orthography",
      labelDe: "Stil & Rechtschreibung (ohne Floskeln)",
      labelEn: "German style & zero clichés",
      labelAr: "أسلوب ألماني احترافي دون عبارات نمطية",
      passed: !hasCliche && !hasGrammarFlaw,
      score: !hasCliche && !hasGrammarFlaw ? 20 : !hasGrammarFlaw ? 13 : 5,
      maxScore: 20,
      hint: hasCliche
        ? 'Einstieg enthält Floskel ("mit großem Interesse") — direkter Praxis-Einstieg wirkt stärker.'
        : hasGrammarFlaw
        ? "Rechtschreib- oder Umlautfehler gefunden."
        : "Klare, aktive Sprache ohne Standardfloskeln.",
    },
    {
      id: "company-fit",
      labelDe: "Unternehmens- & Standortbezug",
      labelEn: "Company & specialty tailoring",
      labelAr: "تخصيص الرسالة لاسم وتخصص الشركة",
      passed: mentionsCompany && Boolean(mentionsCityOrSpec),
      score: mentionsCompany && mentionsCityOrSpec ? 20 : mentionsCompany || mentionsCityOrSpec ? 12 : 4,
      maxScore: 20,
      hint: mentionsCompany
        ? "Betriebs- und Fachbezug im Text belegt."
        : "Betriebsnamen oder fachlichen Schwerpunkt konkret erwähnen.",
    },
    {
      id: "evidence-readiness",
      labelDe: "Belegte Fakten, Verfügbarkeit & < 4,5 MB",
      labelEn: "Grounded proof, readiness & PDF limit",
      labelAr: "توثيق الشهادات، الجاهزية وحجم الملف",
      passed: noHallucinations && hasRelocationOrLang && hasProfileEvidence && sizeOk,
      score:
        (noHallucinations ? 8 : 0) +
        (hasRelocationOrLang ? 6 : 2) +
        (hasProfileEvidence && sizeOk ? 6 : 2),
      maxScore: 20,
      hint: !noHallucinations
        ? (draft.hallucinationWarnings || [])[0]
        : !sizeOk
        ? "PDF überschreitet 4,5 MB E-Mail-Grenze."
        : "Nachweise, Deutsch-Beleg & Einsatzbereitschaft schlüssig.",
    },
  ];

  const totalScore = Math.min(100, checks.reduce((acc, c) => acc + c.score, 0));
  const gradeLabel = totalScore >= 88 ? "Exzellent" : totalScore >= 70 ? "Gut" : "Überarbeiten";

  return {
    totalScore,
    gradeLabel,
    wordCount,
    estimatedLetterPages,
    checks,
  };
}
