export type PacketTabId = "deckblatt" | "anschreibe" | "lebenslauf" | "arbeitsproben";

export interface TargetCompanyLead {
  id: string;
  company: string;
  jobTitle: string;
  email: string;
  street: string;
  plz: string;
  city: string;
  contact: string;
  salutation: string;
  website: string;
  sourcePortal: string;
  specialtyNote: string;
}

export interface AuditFixItem {
  id: string;
  page: string;
  category: "Grammar" | "Letter Format" | "OCR Sync" | "Visual";
  before: string;
  after: string;
  impact: string;
}

export const SAMPLE_CANDIDATE = {
  fullName: "Youssef Boudada",
  birthDate: "20.11.2002",
  birthPlace: "Tarrast Agadir / Marokko",
  nationality: "Marokkanisch",
  address: "Inzegane, Agadir, Marokko",
  email: "youssefboudada66@gmail.com",
  phone: "+212 607 744 193",
  drivingLicense: "Klasse B",
  targetProfession: "Anlagenmechaniker für Sanitär-, Heizungs- und Klimatechnik (2027)",
  germanCert: "telc Deutsch B2 (237 / 300 Punkte · Lesen 75/75 · Hören 75/75)",
  vocationalDiploma: "OFPPT Qualifikationsdiplom: Kälte- und Klimatechnik (Juni 2025 · 13,46 / 20 · Praxis 37/60)",
  activeContinuation: "Techniker für gewerbliche Kälte- und Klimatechnik (1. Jahr · ISTA Inezgane, seit 09.2025)",
  internship: "ERIS FROID | Casablanca (26.06.2025 – 02.09.2025) — Installation, Inbetriebnahme, Wartung & Fehlersuche",
  skills: [
    "Kälte- und Klimaanlagen-Montage",
    "Fehlersuche & Instandhaltung",
    "Kälteschaltpläne & Regelungstechnik",
    "Handwerkliches Geschick & Teamarbeit",
  ],
  languages: [
    { name: "Arabisch", level: "Muttersprache" },
    { name: "Deutsch", level: "B2 (telc zertifiziert)" },
    { name: "Englisch", level: "B1" },
    { name: "Französisch", level: "A2" },
  ],
  attachments: [
    "Motivationsschreiben (Anschreiben)",
    "Tabellarischer Lebenslauf",
    "OFPPT Qualifikationsdiplom & Notenaufstellung (beglaubigt)",
    "Bescheinigung Weiterbildung ISTA Inezgane (2025/2026)",
    "Praktikumsbescheinigung ERIS FROID",
    "telc Deutsch B2 Zertifikat",
    "Arbeitsproben (Montage & Kältetechnik)",
  ],
};

export const SAMPLE_LEADS: TargetCompanyLead[] = [
  {
    id: "nordlicht-shk",
    company: "Nordlicht Kälte- & Wärmepumpen GmbH",
    jobTitle: "Ausbildung zum Anlagenmechaniker SHK (m/w/d)",
    email: "bewerbung@nordlicht-shk-demo.de",
    street: "Werkstraße 18",
    plz: "20457",
    city: "Hamburg",
    contact: "Frau Lena Bergmann",
    salutation: "Sehr geehrte Frau Bergmann,",
    website: "https://nordlicht-shk-demo.de",
    sourcePortal: "Arbeitsagentur",
    specialtyNote: "moderne Wärmepumpen-Systeme und gewerbliche Kältetechnik im norddeutschen Raum",
  },
  {
    id: "suedwest-klima",
    company: "Südwest Gebäudetechnik Meisterbetrieb GmbH",
    jobTitle: "Anlagenmechaniker Sanitär-, Heizungs- und Klimatechnik (m/w/d)",
    email: "ausbildung@suedwest-shk-demo.de",
    street: "Industriering 42",
    plz: "70173",
    city: "Stuttgart",
    contact: "Herr Thomas Kroll",
    salutation: "Sehr geehrter Herr Kroll,",
    website: "https://suedwest-shk-demo.de",
    sourcePortal: "Ausbildung.de",
    specialtyNote: "energieeffiziente Lüftungsanlagen, Sanitärtechnik und Kundendienst-Wartung",
  },
  {
    id: "rhein-energie",
    company: "Rhein-Main Klima & Heizung AG",
    jobTitle: "Ausbildungsplatz Anlagenmechaniker SHK 2027",
    email: "karriere@rhein-main-klima-demo.de",
    street: "Am Gewerbepark 7",
    plz: "60314",
    city: "Frankfurt am Main",
    contact: "",
    salutation: "Sehr geehrte Damen und Herren,",
    website: "https://rhein-main-klima-demo.de",
    sourcePortal: "Google Maps",
    specialtyNote: "gewerbliche Großkälte-Installationen und nachhaltige Gebäudetechnik",
  },
];

export const AUDIT_FIXES: AuditFixItem[] = [
  {
    id: "fix-role",
    page: "Page 1 · Deckblatt",
    category: "Grammar",
    before: "Ausbildung Als Anlagenmechaniker und Sanitär, Heizung, und Klimatechniker",
    after: "Ausbildung als Anlagenmechaniker für Sanitär-, Heizungs- und Klimatechnik",
    impact: "Canonical IHK/HWK profession title & proper comma rules",
  },
  {
    id: "fix-labels",
    page: "Page 1 · Deckblatt",
    category: "Visual",
    before: "Anchreiben · lebnslauf · zeugnisse · kontakt · stray 'B' watermark",
    after: "Anschreiben · Lebenslauf · Zeugnisse · Arbeitsproben · clean studio frame",
    impact: "Eliminates typos and stray overlay artifacts on first impression",
  },
  {
    id: "fix-din",
    page: "Page 2 · Motivationsschreiben",
    category: "Letter Format",
    before: "Generic 'Sehr geehrte Damen und Herren' + orphan '.' + missing recipient block",
    after: "Full German business header + named contact ('Sehr geehrte Frau Bergmann,') + company tailoring",
    impact: "Reads like an authentic, personally researched German business letter",
  },
  {
    id: "fix-cv-typo",
    page: "Page 3 · Lebenslauf",
    category: "Grammar",
    before: "Handwerkliches geschic · Ausbildunzum · ASSAKA, Agadirr · klasse B · LANGUAGES",
    after: "Handwerkliches Geschick · Ausbildung zum · Assaka, Agadir · Klasse B · Sprachkenntnisse",
    impact: "Zero cut-off strings or inconsistent section languages",
  },
  {
    id: "fix-ocr-sync",
    page: "Pages 4–9 · OCR Sync",
    category: "OCR Sync",
    before: "Active 2025/2026 training (Page 6) & Uni Ibn Zohr (Page 7) missing from Page 3 CV",
    after: "Automatically synced ISTA Inezgane 2025/2026 & explained 2020–2023 transition",
    impact: "Closes timeline gaps automatically from uploaded certificates",
  },
  {
    id: "fix-photos",
    page: "Page 10 · Arbeitsproben",
    category: "Visual",
    before: "Unframed 'bilder von der Arbeit' collage without equipment labels",
    after: "Structured 'Arbeitsproben & Praxiseinblicke' grid with technical captions & PPE badges",
    impact: "Turns field photos into verifiable proof of hands-on competence",
  },
];

export function buildTailoredLetter(lead: TargetCompanyLead) {
  const cleanRole = lead.jobTitle.replace(/\s*\(m\/w\/d\)\s*/i, "").trim();
  return {
    subject: `Bewerbung um eine ${cleanRole.toLowerCase().includes("ausbildung") ? cleanRole : `Ausbildung als ${cleanRole}`} zum Start 2027`,
    salutation: lead.salutation,
    paragraphs: [
      `für ${lead.specialtyNote} bei ${lead.company} in ${lead.city} bringe ich genau die Mischung aus Kältetechnik-Vorbildung und Baustellenpraxis mit, die Ihr Team im Arbeitsalltag sofort entlastet. Mit meinem OFPPT-Qualifikationsdiplom im Bereich Kälte- und Klimatechnik (Praxisnote 37/60) sowie meiner laufenden Weiterbildung zum Techniker für gewerbliche Kältetechnik möchte ich meine Ausbildung 2027 gezielt in Ihrem Betrieb beginnen.`,
      `Während meines Betriebspraktikums bei ERIS FROID in Casablanca habe ich aktiv bei der Montage, Inbetriebnahme, Wartung und Fehlersuche von Split- und Lüftungssystemen mitgearbeitet. Sauberes Arbeiten nach Schaltplan, verbindlicher Kundenservice und Teamgeist zeichnen meinen Arbeitsstil auf jeder Baustelle aus.`,
      `Die sprachlichen Voraussetzungen für Berufsschule und Betrieb erfülle ich durch mein bestandenes telc-Zertifikat Deutsch B2 (237 von 300 Punkten, volle Punktzahl im Lese- und Hörverstehen). Ich bin ab Ausbildungsstart flexibel vor Ort in ${lead.city} einsatzbereit und besitze den Führerschein Klasse B.`,
    ],
    closing:
      "Über eine Einladung zu einem persönlichen oder digitalen Vorstellungsgespräch sowie auf Wunsch ein Probearbeiten freue ich mich sehr.",
  };
}

export const LANDING_GENERIC_CANDIDATE = {
  fullName: "Lukas Weber",
  birthDate: "14.05.2003",
  birthPlace: "Musterstadt / Deutschland",
  nationality: "Deutsch",
  address: "Beispielweg 14, 20095 Hamburg",
  email: "lukas.weber@example.de",
  phone: "+49 170 5550194",
  drivingLicense: "Klasse B",
  targetProfession: "Anlagenmechaniker für Sanitär-, Heizungs- und Klimatechnik (2027)",
  germanCert: "telc Deutsch B2 (Sehr gut bestanden · Lesen & Hören 100%)",
  vocationalDiploma: "Berufsfachschule Technik: Kälte- und Klimatechnik (Juni 2025 · Note 1,7)",
  activeContinuation: "Techniker für gewerbliche Kälte- und Klimatechnik (1. Jahr · Technikerschule Nord, seit 09.2025)",
  internship: "Nordklima Technik GmbH | Hamburg (07.2025 – 09.2025) — Installation, Inbetriebnahme, Wartung & Fehlersuche",
  skills: [
    "Kälte- und Klimaanlagen-Montage",
    "Fehlersuche & Instandhaltung",
    "Kälteschaltpläne & Regelungstechnik",
    "Handwerkliches Geschick & Teamarbeit",
  ],
  languages: [
    { name: "Deutsch", level: "B2 / Fließend" },
    { name: "Englisch", level: "B2" },
    { name: "Französisch", level: "Grundkenntnisse" },
  ],
  attachments: [
    "Motivationsschreiben (Anschreiben)",
    "Tabellarischer Lebenslauf",
    "Berufsabschluss & Notenübersicht (beglaubigt)",
    "Bescheinigung Technikerschule Nord (2025/2026)",
    "Praktikumsbescheinigung Nordklima Technik GmbH",
    "Sprachzertifikat Deutsch B2",
    "Arbeitsproben (Montage & Kältetechnik)",
  ],
};

export const LANDING_GENERIC_AUDIT_FIXES: AuditFixItem[] = [
  {
    id: "landing-fix-role",
    page: "Page 1 · Deckblatt",
    category: "Grammar",
    before: "Ausbildung Als Anlagenmechaniker und Sanitär, Heizung, und Klimatechniker",
    after: "Ausbildung als Anlagenmechaniker für Sanitär-, Heizungs- und Klimatechnik",
    impact: "Canonical IHK/HWK profession title & proper comma rules",
  },
  {
    id: "landing-fix-labels",
    page: "Page 1 · Deckblatt",
    category: "Visual",
    before: "Anchreiben · lebnslauf · zeugnisse · kontakt · stray watermark overlay",
    after: "Anschreiben · Lebenslauf · Zeugnisse · Arbeitsproben · clean studio frame",
    impact: "Eliminates typos and stray overlay artifacts on first impression",
  },
  {
    id: "landing-fix-din",
    page: "Page 2 · Motivationsschreiben",
    category: "Letter Format",
    before: "Generic 'Sehr geehrte Damen und Herren' + orphan '.' + missing recipient block",
    after: "Full German business header + named contact ('Sehr geehrte Frau Bergmann,') + company tailoring",
    impact: "Reads like an authentic, personally researched German business letter",
  },
  {
    id: "landing-fix-cv-typo",
    page: "Page 3 · Lebenslauf",
    category: "Grammar",
    before: "Handwerkliches geschic · Ausbildunzum · Musterstadt,, Nord · klasse B · LANGUAGES",
    after: "Handwerkliches Geschick · Ausbildung zum · Musterstadt, Nord · Klasse B · Sprachkenntnisse",
    impact: "Zero cut-off strings or inconsistent section languages",
  },
  {
    id: "landing-fix-ocr-sync",
    page: "Pages 4–9 · OCR Sync",
    category: "OCR Sync",
    before: "Active 2025/2026 training certificate (Page 6) missing from Page 3 CV timeline",
    after: "Automatically synced Technikerschule 2025/2026 & closed prior transition gap",
    impact: "Closes timeline gaps automatically from uploaded certificates",
  },
  {
    id: "landing-fix-photos",
    page: "Page 10 · Arbeitsproben",
    category: "Visual",
    before: "Unframed 'bilder von der Arbeit' collage without equipment labels",
    after: "Structured 'Arbeitsproben & Praxiseinblicke' grid with technical captions & PPE badges",
    impact: "Turns field photos into verifiable proof of hands-on competence",
  },
];

export function buildGenericLandingLetter(lead: TargetCompanyLead) {
  const cleanRole = lead.jobTitle.replace(/\s*\(m\/w\/d\)\s*/i, "").trim();
  return {
    subject: `Bewerbung um eine ${cleanRole.toLowerCase().includes("ausbildung") ? cleanRole : `Ausbildung als ${cleanRole}`} zum Start 2027`,
    salutation: lead.salutation,
    paragraphs: [
      `für ${lead.specialtyNote} bei ${lead.company} in ${lead.city} bringe ich genau die Mischung aus Kältetechnik-Vorbildung und Baustellenpraxis mit, die Ihr Team im Arbeitsalltag sofort entlastet. Mit meinem Abschluss der Berufsfachschule Technik im Bereich Kälte- und Klimatechnik (Note 1,7) sowie meiner laufenden Weiterbildung zum Techniker für gewerbliche Kältetechnik möchte ich meine Ausbildung 2027 gezielt in Ihrem Betrieb beginnen.`,
      `Während meines Betriebspraktikums bei der Nordklima Technik GmbH in Hamburg habe ich aktiv bei der Montage, Inbetriebnahme, Wartung und Fehlersuche von Split- und Lüftungssystemen mitgearbeitet. Sauberes Arbeiten nach Schaltplan, verbindlicher Kundenservice und Teamgeist zeichnen meinen Arbeitsstil auf jeder Baustelle aus.`,
      `Die sprachlichen Voraussetzungen für Berufsschule und Betrieb erfülle ich sicher (Deutsch B2 zertifiziert). Ich bin ab Ausbildungsstart flexibel vor Ort in ${lead.city} einsatzbereit und besitze den Führerschein Klasse B.`,
    ],
    closing:
      "Über eine Einladung zu einem persönlichen oder digitalen Vorstellungsgespräch sowie auf Wunsch ein Probearbeiten freue ich mich sehr.",
  };
}
