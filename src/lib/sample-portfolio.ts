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
  category: "Grammar" | "DIN 5008" | "OCR Sync" | "Visual";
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
    "Motivationsschreiben (DIN 5008)",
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
    category: "DIN 5008",
    before: "Generic 'Sehr geehrte Damen und Herren' + orphan '.' + missing recipient block",
    after: "Full DIN 5008 header + named contact ('Sehr geehrte Frau Bergmann,') + company tailoring",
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
  return {
    subject: `Bewerbung um einen Ausbildungsplatz als ${lead.jobTitle.replace(/\s*\(m\/w\/d\)\s*/i, "")} zum Jahr 2027`,
    salutation: lead.salutation,
    paragraphs: [
      `mit großem Interesse verfolge ich den Schwerpunkt Ihres Unternehmens auf ${lead.specialtyNote}. Durch mein Qualifikationsdiplom im Bereich Kälte- und Klimatechnik (OFPPT, Praxisnote 37/60) sowie meine laufende Weiterbildung zum Techniker für gewerbliche Kältetechnik bringe ich ein starkes technisches Fundament mit, das ich ab 2027 gezielt bei ${lead.company} in ${lead.city} vertiefen möchte.`,
      `Während meines Praktikums bei ERIS FROID in Casablanca habe ich aktiv bei der Montage, Inbetriebnahme, Wartung und Fehlersuche von Kälte- und Klimasystemen mitgewirkt. Diese praxisnahe Arbeit auf Baustellen und im Kundendienst hat mich darin bestärkt, meinen beruflichen Weg langfristig in der modernen Sanitär-, Heizungs- und Klimatechnik in Deutschland zu gestalten.`,
      `Die sprachlichen Voraussetzungen für Berufsschule und Betrieb erfüllte ich durch das bestandene telc-Zertifikat Deutsch B2 (237 von 300 Punkten, volle Punktzahl im Lese- und Hörverstehen). Zuverlässigkeit, Teamgeist und ein sicherer Umgang mit Werkzeugen und Schaltplänen zeichnen meine Arbeitsweise aus.`,
    ],
    closing:
      "Über die Möglichkeit, Sie und Ihr Team in einem persönlichen oder digitalen Vorstellungsgespräch zu überzeugen, freue ich mich sehr.",
  };
}
