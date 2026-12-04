import {
  ApplicationDraft,
  ApplicationDraftSchema,
  CandidateProfile,
  TargetLead,
  VaultDocument,
} from "@/lib/schemas";
import { evaluateApplicationQuality, inferTargetYear } from "@/lib/bewerbung/quality";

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
  { label: "Gruessen -> Grüßen", pattern: /\bGruessen\b/g, replacement: "Grüßen" },
  { label: "Fuehrerschein -> Führerschein", pattern: /\bFuehrerschein\b/g, replacement: "Führerschein" },
  { label: "erfüllte ich durch -> erfülle ich durch", pattern: /\berfüllte\s+ich\s+durch\b/gi, replacement: "erfülle ich durch" },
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

const FEMALE_FIRST_NAMES = new Set([
  "anna", "anja", "andrea", "birgit", "claudia", "daniela", "elena", "eva", "franziska", "hanna",
  "hannah", "heike", "ines", "jana", "jennifer", "jessica", "julia", "katja", "katrin", "kirsten",
  "laura", "lea", "lena", "lisa", "maria", "marina", "melanie", "michaela", "monika", "nadine",
  "nicole", "petra", "sabine", "sandra", "sara", "sarah", "silke", "simone", "sofia", "sophia",
  "stefanie", "stephanie", "susanne", "tanja", "ulrike", "vanessa",
]);

const MALE_FIRST_NAMES = new Set([
  "alexander", "andreas", "benjamin", "bernd", "christian", "christoph", "daniel", "david", "dennis",
  "dirk", "dominik", "erik", "fabian", "felix", "florian", "frank", "georg", "hans", "holger",
  "jan", "jens", "johannes", "jonas", "jörg", "juergen", "jürgen", "kai", "karl", "kevin", "klaus",
  "lars", "lukas", "marcel", "marco", "marcus", "mario", "markus", "martin", "matthias", "max",
  "maximilian", "michael", "niklas", "oliver", "patrick", "paul", "peter", "philipp", "ralf",
  "robert", "sebastian", "simon", "stefan", "stephan", "sven", "thomas", "tim", "tobias", "torsten",
  "uwe", "wolfgang",
]);

export function resolveGermanSalutation(contactName?: string): string {
  const clean = (contactName || "")
    .replace(/^(?:ansprechpartner(?:in)?|kontakt|i\.a\.|hr)[:\s]+/i, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!clean) return "Sehr geehrte Damen und Herren,";

  const frauMatch = clean.match(/\bFrau\s+(?:(?:Dr\.|Prof\.|Dipl\.-Ing\.)\s+)*([^\s,]+(?:\s+[^\s,]+)?)$/i);
  if (frauMatch) {
    const parts = frauMatch[1].trim().split(" ");
    return `Sehr geehrte Frau ${parts[parts.length - 1]},`;
  }

  const herrMatch = clean.match(/\bHerr(?:n)?\s+(?:(?:Dr\.|Prof\.|Dipl\.-Ing\.)\s+)*([^\s,]+(?:\s+[^\s,]+)?)$/i);
  if (herrMatch) {
    const parts = herrMatch[1].trim().split(" ");
    return `Sehr geehrter Herr ${parts[parts.length - 1]},`;
  }

  // Fallback for bare "First Last" when first name gender is unambiguous in DACH lists
  const withoutTitles = clean.replace(/\b(?:Dr\.|Prof\.|Dipl\.-Ing\.|M\.Sc\.|B\.Sc\.)\s*/gi, "").trim();
  const tokens = withoutTitles.split(/\s+/);
  if (tokens.length >= 2) {
    const first = tokens[0].toLowerCase();
    const last = tokens[tokens.length - 1];
    if (FEMALE_FIRST_NAMES.has(first)) return `Sehr geehrte Frau ${last},`;
    if (MALE_FIRST_NAMES.has(first)) return `Sehr geehrter Herr ${last},`;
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
  const systemPrompt = `Du bist ein erfahrener deutscher Bewerbungsberater für Ausbildung, Handwerk und Technik.
REGELN:
1. Schreibe ein präzises, authentisches DIN-5008-Motivationsschreiben (max. 3 kompakte Absätze + kurzer Schlusssatz, 160–270 Wörter, passt sicher auf 1 A4-Seite).
2. VERBOTENE KLISCHEES: Beginne NIEMALS mit "Mit großem Interesse..." oder "Hiermit bewerbe ich mich...". Steige direkt mit konkretem Nutzen für den Betrieb und belegbarer Praxis ein.
3. Verwende AUSSCHLIESSLICH belegbare Fakten aus CandidateProfile und VerifiedFacts. Erfinde NIEMALS Daten, Noten oder Stationen.
4. Wenn der Bewerber aus dem Ausland kommt, bestätige knapp und souverän Standortverfügbarkeit zum Ausbildungsstart sowie Sprachsicherheit für die Berufsschule.
5. Antworte als reines JSON: {"subject": string, "salutation": string, "paragraphs": string[], "closing": string}.`;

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
  const targetYear = inferTargetYear(profile.targetProfession, lead.jobTitle);
  const hasExplicitYearInRole = /\b202[6-9]\b/.test(cleanRole);
  const fallbackSubject = `Bewerbung um eine ${
    cleanRole.toLowerCase().includes("ausbildung") ? cleanRole : `Ausbildung als ${cleanRole}`
  }${hasExplicitYearInRole ? "" : ` zum Start ${targetYear}`}`;

  const cityLabel = lead.city || "Ihrem Standort";
  const tradeContext = `${cleanRole} ${profile.targetProfession} ${lead.specialtyNote || ""}`.toLowerCase();
  const isTechnicalTrade = /kälte|klima|shk|heizung|sanitär|elektro|mechatron|technik|montage|wartung/.test(tradeContext);
  const routineStrength = isTechnicalTrade
    ? "Sauberes Arbeiten nach technischen Unterlagen, fachgerechte Montage sowie ein freundliches Auftreten beim Kunden sind für mich selbstverständlich."
    : "Zuverlässige Einarbeitung in betriebliche Abläufe, sorgfältige Dokumentation und freundlicher Umgang im Team und Kundenkontakt zeichnen mich aus.";

  const specialtyLead = lead.specialtyNote
    ? `für ${lead.specialtyNote} bei ${lead.company} in ${cityLabel}`
    : `für die ${cleanRole.toLowerCase().includes("ausbildung") ? cleanRole : `Ausbildung als ${cleanRole}`} bei ${lead.company} in ${cityLabel}`;

  const isAbroad =
    !/deutschland|\bberlin\b|\bhamburg\b|\bmünchen\b|\bstuttgart\b|\bfrankfurt\b|\bköln\b/i.test(profile.address) ||
    /^\+(?!49\b)/.test(profile.phone.trim());

  const readinessSentence = isAbroad
    ? ` Zum Ausbildungsstart ${targetYear} bin ich flexibel vor Ort in ${cityLabel} einsatzbereit.`
    : "";

  const fallbackParagraphs = [
    `${specialtyLead} bringe ich genau die Kombination aus theoretischer Vorbildung und praktischer Motivation mit, die Ihr Betrieb sucht. ${profile.vocationalDiploma ? `Durch meinen Abschluss (${profile.vocationalDiploma})` : "Durch meine gezielte Vorbildung"}${profile.activeContinuation ? ` sowie meine aktuelle Weiterbildung (${profile.activeContinuation})` : ""} habe ich mir ein belastbares Fundament erarbeitet, um ab ${targetYear} in Ihrem Team produktiv mitzuarbeiten.`,
    `${profile.internship ? `In meinem Praktikum (${profile.internship}) konnte ich meine Belastbarkeit bereits direkt im Betriebsalltag unter Beweis stellen.` : "Praxisnähe, Zuverlässigkeit und schnelle Auffassungsgabe prägen meine bisherige Arbeitsweise."}${customFocus ? ` Besonderen Wert lege ich dabei auf ${customFocus}.` : ` ${routineStrength}`}`,
    `${profile.germanCert ? `Die sprachlichen Anforderungen für Berufsschule und Betrieb erfülle ich sicher durch ${profile.germanCert}.` : "Über solide Deutschkenntnisse für den betrieblichen Alltag und die Berufsschule verfüge ich."}${readinessSentence}${profile.drivingLicense ? ` Zudem besitze ich den Führerschein ${profile.drivingLicense}.` : ""}`,
  ];

  const fallbackClosing =
    "Über eine Einladung zu einem persönlichen oder digitalen Vorstellungsgespräch sowie auf Wunsch ein kurzes Probearbeiten freue ich mich sehr.";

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

  // Hallucination & quality guards
  const hallucinationWarnings: string[] = [];
  const joinedBody = normPars.join(" ");
  if (/\bC1\b|\bC2\b/i.test(joinedBody) && !/\bC1\b|\bC2\b/i.test(profile.germanCert)) {
    hallucinationWarnings.push("Sprachniveau im Entwurf prüfen — Profil belegt kein C1/C2.");
  }
  const wordCount = joinedBody.trim().split(/\s+/).filter(Boolean).length;
  if (wordCount > 315) {
    hallucinationWarnings.push(`Anschreiben ist mit ${wordCount} Wörtern zu lang für 1 DIN-5008-Seite.`);
  }

  const quality = evaluateApplicationQuality({
    profile,
    lead,
    draft: {
      subject: normSub.text,
      salutation: normSal.text,
      paragraphs: normPars,
      closing: normClose.text,
      grammarFixesApplied: Array.from(new Set(grammarFixesApplied)),
      hallucinationWarnings,
    },
    documents,
  });

  return ApplicationDraftSchema.parse({
    subject: normSub.text,
    salutation: normSal.text,
    paragraphs: normPars,
    closing: normClose.text,
    verifiedFactsUsed,
    grammarFixesApplied: Array.from(new Set(grammarFixesApplied)),
    hallucinationWarnings,
    qualityScore: quality.totalScore,
    provider: aiResult?.provider || "grounded-local",
  });
}
