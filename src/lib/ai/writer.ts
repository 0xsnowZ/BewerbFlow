import {
  ApplicationDraft,
  ApplicationDraftSchema,
  CandidateProfile,
  TargetLead,
  VaultDocument,
} from "@/lib/schemas";

const GERMAN_REPLACEMENTS: Array<{ label: string; pattern: RegExp; replacement: string }> = [
  { label: "Anchreiben -> Anschreiben", pattern: /\bAnchreiben\b/gi, replacement: "Anschreiben" },
  { label: "lebnslauf -> Lebenslauf", pattern: /\blebnslauf\b/gi, replacement: "Lebenslauf" },
  { label: "Ausbildung Als -> Ausbildung als", pattern: /\bAusbildung\s+Als\b/g, replacement: "Ausbildung als" },
  {
    label: "SanitärHeizungs-und -> Sanitär-, Heizungs- und Klimatechnik",
    pattern: /Sanitär\s*,?\s*Heizung(?:s)?\s*,?\s*[- ]?und\s+Klimatechniker?/gi,
    replacement: "Sanitär-, Heizungs- und Klimatechnik",
  },
  { label: "Handwerkliches geschic -> Handwerkliches Geschick", pattern: /Handwerkliches\s+geschic\b/gi, replacement: "Handwerkliches Geschick" },
  { label: "Ausbildunzum -> Ausbildung zum", pattern: /\bAusbildunzum\b/gi, replacement: "Ausbildung zum" },
  { label: "klasse B -> Klasse B", pattern: /\bklasse\s+B\b/g, replacement: "Klasse B" },
  { label: "Agadirr -> Agadir", pattern: /\bAgadirr\b/gi, replacement: "Agadir" },
  { label: "bilder von der Arbeit -> Arbeitsproben & Praxiseinblicke", pattern: /\bbilder\s+von\s+der\s+Arbeit\b/gi, replacement: "Arbeitsproben & Praxiseinblicke" },
  { label: "Remove orphan period lines", pattern: /\n\s*\.\s*\n/g, replacement: "\n" },
  { label: "Normalize double bullet dashes", pattern: /-\s+-/g, replacement: "- " },
];

export function normalizeGermanApplicationText(raw: string): { text: string; fixes: string[] } {
  let out = raw || "";
  const fixes: string[] = [];
  for (const rule of GERMAN_REPLACEMENTS) {
    if (rule.pattern.test(out)) {
      fixes.push(rule.label);
      out = out.replace(rule.pattern, rule.replacement);
    }
  }
  out = out.replace(/[ \t]+\n/g, "\n").trim();
  return { text: out, fixes };
}

export function resolveGermanSalutation(contactName?: string): string {
  const clean = (contactName || "").replace(/\s+/g, " ").trim();
  if (!clean) return "Sehr geehrte Damen und Herren,";

  const frauMatch = clean.match(/\bFrau\s+(?:Dr\.\s+|Prof\.\s+)?([^\s,]+(?:\s+[^\s,]+)?)$/i);
  if (frauMatch) {
    const parts = frauMatch[1].trim().split(" ");
    return `Sehr geehrte Frau ${parts[parts.length - 1]},`;
  }

  const herrMatch = clean.match(/\bHerr(?:n)?\s+(?:Dr\.\s+|Prof\.\s+)?([^\s,]+(?:\s+[^\s,]+)?)$/i);
  if (herrMatch) {
    const parts = herrMatch[1].trim().split(" ");
    return `Sehr geehrter Herr ${parts[parts.length - 1]},`;
  }

  return "Sehr geehrte Damen und Herren,";
}

function collectVerifiedFacts(profile: CandidateProfile, documents: VaultDocument[]): string[] {
  const facts: string[] = [];
  if (profile.vocationalDiploma) facts.push(profile.vocationalDiploma);
  if (profile.activeContinuation) facts.push(profile.activeContinuation);
  if (profile.internship) facts.push(profile.internship);
  if (profile.germanCert) facts.push(profile.germanCert);
  for (const doc of documents) {
    if (doc.ocr?.credentialTitle) {
      facts.push(
        `${doc.ocr.credentialTitle}${doc.ocr.gradeOrScore ? ` (${doc.ocr.gradeOrScore})` : ""}`
      );
    }
  }
  return Array.from(new Set(facts)).slice(0, 8);
}

async function tryLlmDraft(
  profile: CandidateProfile,
  lead: TargetLead,
  verifiedFacts: string[],
  customFocus: string
): Promise<{
  provider: "openai" | "gemini";
  subject: string;
  salutation: string;
  paragraphs: string[];
  closing: string;
} | null> {
  const systemPrompt = `Du bist ein erfahrener deutscher Bewerbungsberater für Ausbildung und Handwerk.
REGELN:
1. Schreibe ein präzises, authentisches DIN-5008-Motivationsschreiben (max. 3 Absätze + kurzer Schlusssatz, passt sicher auf 1 A4-Seite).
2. Verwende AUSSCHLIESSLICH belegbare Fakten aus CandidateProfile und VerifiedFacts. Erfinde NIEMALS Daten, Noten oder Stationen.
3. Antworte als reines JSON: {"subject": string, "salutation": string, "paragraphs": string[], "closing": string}.`;

  const userPayload = JSON.stringify({
    candidate: {
      fullName: profile.fullName,
      targetProfession: profile.targetProfession,
      germanCert: profile.germanCert,
      vocationalDiploma: profile.vocationalDiploma,
      activeContinuation: profile.activeContinuation,
      internship: profile.internship,
      skills: profile.skills,
    },
    verifiedFacts,
    targetCompany: {
      company: lead.company,
      jobTitle: lead.jobTitle,
      city: lead.city,
      salutation: lead.salutation || resolveGermanSalutation(lead.contact),
      specialtyNote: lead.specialtyNote,
    },
    focusInstruction: customFocus || "Praxisnähe, Zuverlässigkeit und Lernbereitschaft betonen",
  });

  const openAiKey = process.env.OPENAI_API_KEY;
  if (openAiKey) {
    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openAiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          temperature: 0.35,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPayload },
          ],
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const raw = data?.choices?.[0]?.message?.content || "";
        const parsed = JSON.parse(raw);
        if (parsed?.subject && Array.isArray(parsed?.paragraphs) && parsed.paragraphs.length > 0) {
          return { provider: "openai", ...parsed };
        }
      }
    } catch {
      // Fallback safely to Gemini or deterministic generator
    }
  }

  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
          geminiKey
        )}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            generationConfig: { responseMimeType: "application/json", temperature: 0.35 },
            contents: [{ parts: [{ text: `${systemPrompt}\n\nDaten:\n${userPayload}` }] }],
          }),
        }
      );
      if (res.ok) {
        const data = await res.json();
        const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
        const parsed = JSON.parse(raw);
        if (parsed?.subject && Array.isArray(parsed?.paragraphs) && parsed.paragraphs.length > 0) {
          return { provider: "gemini", ...parsed };
        }
      }
    } catch {
      // Fallback to deterministic generator
    }
  }

  return null;
}

export async function generateGroundedDraft({
  profile,
  lead,
  documents = [],
  customFocus = "",
}: {
  profile: CandidateProfile;
  lead: TargetLead;
  documents?: VaultDocument[];
  customFocus?: string;
}): Promise<ApplicationDraft> {
  const verifiedFactsUsed = collectVerifiedFacts(profile, documents);
  const resolvedSalutation = lead.salutation || resolveGermanSalutation(lead.contact);

  const aiResult = await tryLlmDraft(profile, lead, verifiedFactsUsed, customFocus);

  const cleanRole = lead.jobTitle.replace(/\s*\(m\/w\/d\)\s*/gi, "").trim() || profile.targetProfession;
  const fallbackSubject = `Bewerbung um eine ${cleanRole.toLowerCase().includes("ausbildung") ? cleanRole : `Ausbildung als ${cleanRole}`}`;

  const specialtyClause = lead.specialtyNote
    ? `mit großem Interesse verfolge ich den fachlichen Schwerpunkt von ${lead.company} auf ${lead.specialtyNote}. `
    : `mit großem Interesse bewerbe ich mich um einen Ausbildungsplatz in Ihrem Betrieb in ${lead.city || "Deutschland"}. `;

  const fallbackParagraphs = [
    `${specialtyClause}${profile.vocationalDiploma ? `Durch meinen Abschluss (${profile.vocationalDiploma})` : "Durch meine technische Vorbildung"}${profile.activeContinuation ? ` sowie meine aktuelle Weiterbildung (${profile.activeContinuation})` : ""} bringe ich fundierte Grundlagen mit, die ich zielgerichtet in Ihrem Team vertiefen möchte.`,
    `${profile.internship ? `In meinem Praktikum (${profile.internship}) konnte ich bereits wertvolle Baustellen- und Wartungserfahrung sammeln.` : "Praktische Zuverlässigkeit, technisches Verständnis und Teamarbeit zeichnen meine Arbeitsweise aus."}${customFocus ? ` Besonders hervorheben möchte ich dabei: ${customFocus}.` : " Präzises Arbeiten nach Schaltplan und ein freundlicher Umgang im Kundenkontakt sind für mich selbstverständlich."}`,
    `${profile.germanCert ? `Mit meinem Sprachnachweis (${profile.germanCert}) bin ich sprachlich sicher auf die Berufsschule und den Betriebsalltag vorbereitet.` : "Ich verfüge über solide Deutschkenntnisse für den betrieblichen Alltag und die Berufsschule."}${profile.drivingLicense ? ` Darüber hinaus besitze ich den Führerschein ${profile.drivingLicense}.` : ""}`,
  ];

  const fallbackClosing =
    "Über eine Einladung zu einem persönlichen oder digitalen Vorstellungsgespräch freue ich mich sehr.";

  const rawSubject = aiResult?.subject || fallbackSubject;
  const rawSalutation = aiResult?.salutation || resolvedSalutation;
  const rawParagraphs = aiResult?.paragraphs || fallbackParagraphs;
  const rawClosing = aiResult?.closing || fallbackClosing;

  const grammarFixesApplied: string[] = [];
  const normSub = normalizeGermanApplicationText(rawSubject);
  grammarFixesApplied.push(...normSub.fixes);
  const normSal = normalizeGermanApplicationText(rawSalutation);
  grammarFixesApplied.push(...normSal.fixes);
  const normPars = rawParagraphs.map((p) => {
    const res = normalizeGermanApplicationText(p);
    grammarFixesApplied.push(...res.fixes);
    return res.text;
  });
  const normClose = normalizeGermanApplicationText(rawClosing);
  grammarFixesApplied.push(...normClose.fixes);

  // Hallucination guard: flag if C1/C2 claimed when only B1/B2 exists in vault
  const hallucinationWarnings: string[] = [];
  const joinedBody = normPars.join(" ");
  if (/\bC1\b|\bC2\b/i.test(joinedBody) && !/\bC1\b|\bC2\b/i.test(profile.germanCert)) {
    hallucinationWarnings.push("Sprachniveau im Entwurf prüfen — Profil belegt kein C1/C2.");
  }

  return ApplicationDraftSchema.parse({
    subject: normSub.text,
    salutation: normSal.text,
    paragraphs: normPars,
    closing: normClose.text,
    verifiedFactsUsed,
    grammarFixesApplied: Array.from(new Set(grammarFixesApplied)),
    hallucinationWarnings,
    provider: aiResult?.provider || "grounded-local",
  });
}
