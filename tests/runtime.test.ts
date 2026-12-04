import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import * as XLSX from "xlsx";
import { PDFDocument } from "pdf-lib";
import { SUPPORTED_LANGS, TRANSLATIONS } from "@/lib/i18n/translations";
import {
  evaluateApplicationQuality,
  parseStructuredCvData,
} from "@/lib/bewerbung/quality";
import {
  analyzeVaultDiagnostics,
  extractStructuredFactsFromText,
} from "@/lib/ocr/extractor";
import {
  generateGroundedDraft,
  normalizeGermanApplicationText,
  resolveGermanSalutation,
} from "@/lib/ai/writer";
import { parseAutoAzubiLeadsBuffer } from "@/lib/leads/importer";
import { compileApplicationPdfBundle, toWinAnsiSafe } from "@/lib/pdf/compiler";
import {
  calculateStaggeredSchedule,
  needsFollowUpReminder,
  snapToBusinessWindow,
} from "@/lib/outreach/drip";
import { buildOutreachEmailCopy, dispatchApplicationEmail } from "@/lib/outreach/mailer";
import {
  buildDefaultVaultState,
  deleteBundlePdf,
  deleteStoredFile,
  detectAllowedMimeFromBytes,
  isServerlessRuntime,
  readBundlePdfBytes,
  readStoredFileBytes,
  readVaultState,
  resolveDataRoot,
  resolveSafeUploadPath,
  storeBundlePdfBytes,
  storeUploadedFile,
  writeVaultState,
} from "@/lib/storage/repository";
import {
  hashPassword,
  sanitizeRedirectPath,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from "@/lib/auth/crypto";
import {
  authenticateUserWithPassword,
  createUserWithPassword,
} from "@/lib/auth/users";

test("Phase 2 Runtime - upload magic-byte verification & path safety", () => {
  assert.equal(detectAllowedMimeFromBytes(Buffer.from("%PDF-1.7\n...")), "application/pdf");
  assert.equal(detectAllowedMimeFromBytes(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d])), "image/png");
  assert.equal(detectAllowedMimeFromBytes(Buffer.from([0xff, 0xd8, 0xff, 0xe0])), "image/jpeg");
  assert.equal(detectAllowedMimeFromBytes(Buffer.from("<html><script>alert(1)</script></html>")), null);

  const safePath = resolveSafeUploadPath("../../etc/passwd");
  assert.equal(path.basename(safePath), "passwd");
  assert.ok(safePath.includes(`${path.sep}uploads${path.sep}passwd`));
});

test("Phase 2 Runtime - OCR parser & diagnostics match Youssef Boudada sample certificates", () => {
  const telcRes = extractStructuredFactsFromText(
    "telc Deutsch B2 Zertifikat Boudada Youssef Summe 237,0 / 300 Punkte Leseverstehen 75,0",
    "telc_b2.pdf",
    "pdftotext"
  );
  assert.equal(telcRes.inferredKind, "language_cert");
  assert.equal(telcRes.facts.languageLevel, "telc Deutsch B2");
  assert.equal(telcRes.facts.gradeOrScore, "237,0 / 300");

  const contRes = extractStructuredFactsFromText(
    "Bescheinigung über die Fortsetzung der Ausbildung Fachinstitut ISTA Inezgane 2025/2026",
    "fortsetzung.pdf",
    "pdftotext"
  );
  assert.equal(contRes.inferredKind, "diploma");
  assert.ok(contRes.facts.credentialTitle?.includes("Fortsetzung"));

  const base = buildDefaultVaultState();
  const profileMissingCont = { ...base.profile, activeContinuation: "" };
  const diagnostics = analyzeVaultDiagnostics(profileMissingCont, [
    {
      id: "d1",
      kind: contRes.inferredKind,
      originalName: "fortsetzung.pdf",
      mimeType: "application/pdf",
      sizeBytes: 1200,
      storageKey: "fake.pdf",
      caption: "",
      sortOrder: 0,
      includeInBundle: true,
      ocr: contRes.facts,
      verifiedByUser: false,
      createdAt: new Date().toISOString(),
    },
  ]);
  assert.ok(diagnostics.some((d) => d.severity === "warning" && d.title.includes("Aktive Weiterbildung")));
});

test("Phase 2 Runtime - German normalizer, salutation resolver & grounded draft generator", async () => {
  const norm = normalizeGermanApplicationText(
    "Anchreiben: Ausbildung Als Anlagenmechaniker. Handwerkliches geschic, klasse B.\n.\n- -Wartung"
  );
  assert.ok(norm.text.includes("Anschreiben"));
  assert.ok(norm.text.includes("Ausbildung als Anlagenmechaniker"));
  assert.ok(norm.text.includes("Handwerkliches Geschick"));
  assert.ok(norm.text.includes("Klasse B"));
  assert.ok(!norm.text.includes("\n.\n"));
  assert.ok(norm.fixes.length >= 4);

  assert.equal(resolveGermanSalutation("Frau Lena Bergmann"), "Sehr geehrte Frau Bergmann,");
  assert.equal(resolveGermanSalutation("Herr Dr. Thomas Kroll"), "Sehr geehrter Herr Kroll,");
  assert.equal(resolveGermanSalutation("Ansprechpartner: Lena Bergmann"), "Sehr geehrte Frau Bergmann,");
  assert.equal(resolveGermanSalutation("Thomas Kroll"), "Sehr geehrter Herr Kroll,");
  assert.equal(resolveGermanSalutation(""), "Sehr geehrte Damen und Herren,");

  const state = buildDefaultVaultState();
  const draft = await generateGroundedDraft({
    profile: state.profile,
    lead: state.leads[0],
    documents: [],
    customFocus: "Wärmepumpen-Inbetriebnahme",
  });
  assert.equal(draft.provider, "grounded-local");
  assert.equal(draft.salutation, "Sehr geehrte Frau Bergmann,");
  assert.ok(draft.paragraphs.join(" ").includes("Wärmepumpen-Inbetriebnahme"));
  assert.doesNotMatch(draft.paragraphs[0], /mit großem Interesse/i);
  assert.ok((draft.qualityScore || 0) >= 85, `Expected qualityScore >= 85, got ${draft.qualityScore}`);
  assert.equal(draft.hallucinationWarnings.length, 0);
});

test("Phase 2 Runtime - AutoAzubi 11-column .xlsx importer parses leads cleanly", () => {
  const rows = [
    [
      "Company Name",
      "Job Title",
      "Email",
      "Street",
      "PLZ",
      "City",
      "Contact Person",
      "Website",
      "Telephone",
      "Source Portal",
      "Extracted Date",
    ],
    [
      "Hanse Klima GmbH",
      "Anlagenmechaniker SHK (m/w/d)",
      "azubi@hanse-klima.de",
      "Elbchaussee 12",
      "22765",
      "Hamburg",
      "Herr Lukas Weber",
      "https://hanse-klima.de",
      "+49 40 55501",
      "Arbeitsagentur",
      "2026-12-03",
    ],
  ];
  const ws = XLSX.utils.aoa_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "AutoAzubi Leads");
  const xlsxBuf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;

  const parsed = parseAutoAzubiLeadsBuffer(xlsxBuf, "autoazubi_leads_2026-12-03.xlsx");
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].company, "Hanse Klima GmbH");
  assert.equal(parsed[0].plz, "22765");
  assert.equal(parsed[0].salutation, "Sehr geehrter Herr Weber,");
});

test("Phase 2 Runtime - PDF bundle compiler creates valid DIN 5008 PDF & merges uploaded certificate pages", async () => {
  assert.equal(toWinAnsiSafe("Straße ✓ → €"), "Straße [OK] -> EUR");

  // Create synthetic 2-page PDF certificate
  const certPdf = await PDFDocument.create();
  certPdf.addPage([595, 842]).drawText("telc Deutsch B2 - Page 1");
  certPdf.addPage([595, 842]).drawText("Notenaufstellung - Page 2");
  const certBytes = Buffer.from(await certPdf.save());
  const storageKey = storeUploadedFile(certBytes, "application/pdf");

  try {
    const state = buildDefaultVaultState();
    const result = await compileApplicationPdfBundle({
      profile: state.profile,
      documents: [
        {
          id: "cert-1",
          kind: "language_cert",
          originalName: "telc_B2_Boudada.pdf",
          mimeType: "application/pdf",
          sizeBytes: certBytes.byteLength,
          storageKey,
          caption: "",
          sortOrder: 0,
          includeInBundle: true,
          verifiedByUser: true,
          createdAt: new Date().toISOString(),
        },
      ],
      payload: {
        lead: state.leads[0],
        draft: {
          subject: "Bewerbung als Anlagenmechaniker SHK",
          salutation: "Sehr geehrte Frau Bergmann,",
          paragraphs: [
            "mit großem Interesse bewerbe ich mich um einen Ausbildungsplatz in Ihrem Betrieb.",
            "Durch mein Praktikum bei ERIS FROID bringe ich fundierte Praxiserfahrung mit.",
          ],
          closing: "Über eine Einladung zum Vorstellungsgespräch freue ich mich sehr.",
        },
        sections: {
          deckblatt: true,
          anschreibe: true,
          lebenslauf: true,
          arbeitsproben: true,
        },
      },
    });

    assert.ok(Buffer.from(result.bytes.slice(0, 5)).toString("ascii") === "%PDF-");
    assert.equal(result.pageCount, 6); // 4 generated pages + 2 merged certificate pages
    assert.equal(result.underEmailLimit, true);
    assert.deepEqual(result.mergedDocumentNames, ["telc_B2_Boudada.pdf"]);

    const reloaded = await PDFDocument.load(result.bytes);
    assert.equal(reloaded.getPageCount(), 6);
  } finally {
    deleteStoredFile(storageKey);
  }
});

test("Phase 3-4 Runtime - Safe Drip Scheduler, Daily Cap & MIME Mail Dispatch", async () => {
  // Saturday 2026-12-05T10:00:00Z must advance cleanly out of weekend into Monday business hours
  const sat = new Date("2026-12-05T10:00:00Z");
  const snapped = snapToBusinessWindow(
    sat,
    { minGapMinutes: 3, maxGapMinutes: 8, dailyCap: 25, businessHoursOnly: true, paused: false },
    new Map()
  );
  const berlinWeekday = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Berlin",
    weekday: "short",
  }).format(snapped);
  assert.notEqual(berlinWeekday, "Sat");
  assert.notEqual(berlinWeekday, "Sun");

  // Enforce daily cap = 2 spills 3rd slot to next business day
  const slots = calculateStaggeredSchedule(
    3,
    { minGapMinutes: 4, maxGapMinutes: 4, dailyCap: 2, businessHoursOnly: true, paused: false },
    new Date("2026-12-07T08:00:00Z"),
    [],
    () => 0.5
  );
  assert.equal(slots.length, 3);
  const gap12 = (new Date(slots[1]).getTime() - new Date(slots[0]).getTime()) / 60000;
  assert.equal(gap12, 4);
  const day1 = new Date(slots[0]).toISOString().slice(0, 10);
  const day3 = new Date(slots[2]).toISOString().slice(0, 10);
  assert.notEqual(day1, day3, "3rd send must spill to next day when dailyCap=2");

  // Follow-up reminder triggers after >= 10 days
  const state = buildDefaultVaultState();
  const baseApp = {
    id: "app-1",
    leadId: state.leads[0].id,
    company: state.leads[0].company,
    jobTitle: state.leads[0].jobTitle,
    recipientEmail: "hr@example.de",
    recipientName: "Frau Bergmann",
    city: "Hamburg",
    sourcePortal: "Arbeitsagentur",
    status: "sent" as const,
    emailSubject: "Bewerbung",
    emailBody: "Sehr geehrte Frau Bergmann,",
    draft: {
      subject: "Bewerbung",
      salutation: "Sehr geehrte Frau Bergmann,",
      paragraphs: ["Test"],
      closing: "Danke",
      verifiedFactsUsed: [],
      grammarFixesApplied: [],
      hallucinationWarnings: [],
      provider: "grounded-local" as const,
    },
    bundleKey: "",
    bundlePageCount: 1,
    bundleSizeBytes: 500,
    underEmailLimit: true,
    scheduledAt: null,
    sentAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
    deliveryMode: "preview-simulated" as const,
    providerMessageId: "sim-1",
    notes: "",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  assert.equal(needsFollowUpReminder(baseApp), true);
  assert.equal(
    needsFollowUpReminder({ ...baseApp, sentAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() }),
    false
  );

  // Store & read compiled bundle + build MIME email preview
  const copy = buildOutreachEmailCopy(state.profile, state.leads[0]);
  assert.ok(copy.subject.includes("Youssef Boudada"));
  const fakePdf = Buffer.from("%PDF-1.4\n%test\n");
  const key = storeBundlePdfBytes(fakePdf, "testapp");
  try {
    const loaded = readBundlePdfBytes(key);
    assert.ok(loaded && loaded.byteLength === fakePdf.byteLength);
    const dispatchRes = await dispatchApplicationEmail({
      profile: state.profile,
      application: { ...baseApp, emailSubject: copy.subject, emailBody: copy.body },
      pdfBytes: fakePdf,
    });
    assert.equal(dispatchRes.deliveryMode, "preview-simulated");
    assert.ok(dispatchRes.mimeSizeBytes > fakePdf.byteLength);
  } finally {
    deleteBundlePdf(key);
  }
});

function collectLeafStrings(node: unknown, prefix = ""): Array<[string, string]> {
  if (typeof node === "string") {
    return [[prefix, node]];
  }
  if (Array.isArray(node)) {
    return node.flatMap((item, idx) => collectLeafStrings(item, `${prefix}[${idx}]`));
  }
  if (node && typeof node === "object") {
    return Object.entries(node as Record<string, unknown>).flatMap(([k, v]) =>
      collectLeafStrings(v, prefix ? `${prefix}.${k}` : k)
    );
  }
  return [];
}

test("i18n - complete key parity across en, de, ar and Arabic script coverage", () => {
  assert.deepEqual(SUPPORTED_LANGS, ["en", "de", "ar"]);
  const baseEntries = collectLeafStrings(TRANSLATIONS.en);
  const baseKeys = baseEntries.map(([k]) => k).sort();

  for (const lang of SUPPORTED_LANGS) {
    const entries = collectLeafStrings(TRANSLATIONS[lang]);
    const keys = entries.map(([k]) => k).sort();
    assert.deepEqual(keys, baseKeys, `Translation keys mismatch for locale: ${lang}`);
    for (const [keyPath, val] of entries) {
      assert.ok(val.trim().length > 0, `Empty translation string at ${lang}.${keyPath}`);
    }
  }

  for (const ns of ["nav", "landing", "vault", "studio", "tracker", "designSystem"] as const) {
    const serialized = JSON.stringify(TRANSLATIONS.ar[ns]);
    assert.match(serialized, /[\u0600-\u06FF]/, `Missing Arabic script in ar.${ns}`);
  }
});

test("Vercel serverless readiness - resolveDataRoot falls back cleanly to tmpdir under VERCEL=1", () => {
  const prevVercel = process.env.VERCEL;
  const prevCustom = process.env.BEWERBFLOW_DATA_DIR;
  try {
    delete process.env.BEWERBFLOW_DATA_DIR;
    process.env.VERCEL = "1";
    assert.equal(isServerlessRuntime(), true);
    assert.equal(resolveDataRoot(), path.join(os.tmpdir(), "bewerbflow-data"));

    process.env.BEWERBFLOW_DATA_DIR = "/tmp/custom-bewerbflow";
    assert.equal(resolveDataRoot(), "/tmp/custom-bewerbflow");
  } finally {
    if (prevVercel === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = prevVercel;
    if (prevCustom === undefined) delete process.env.BEWERBFLOW_DATA_DIR;
    else process.env.BEWERBFLOW_DATA_DIR = prevCustom;
  }
});

test("Bewerbung Quality Upgrade - umlauts, 2-col CV, quality scoring & executive email", async () => {
  const compilerSrc = fs.readFileSync(path.join(process.cwd(), "src/lib/pdf/compiler.ts"), "utf8");
  assert.ok(compilerSrc.includes("Mit freundlichen Grüßen"), "PDF compiler must use real German umlaut Grüße");
  assert.ok(compilerSrc.includes("Führerschein"), "PDF compiler must use real German umlaut Führerschein");
  assert.ok(!compilerSrc.includes("Mit freundlichen Gruessen"), "Must not regress to ASCII Gruessen");
  assert.ok(!compilerSrc.includes("Fuehrerschein"), "Must not regress to ASCII Fuehrerschein");

  const state = buildDefaultVaultState();
  const cv = parseStructuredCvData(state.profile, []);
  assert.equal(cv.experienceRows.length, 1);
  assert.ok(cv.educationRows.length >= 3);

  const email = buildOutreachEmailCopy(state.profile, {
    company: state.leads[0].company,
    salutation: state.leads[0].salutation,
    jobTitle: state.leads[0].jobTitle,
    specialtyNote: state.leads[0].specialtyNote,
  });
  assert.ok(email.body.includes("• "), "Executive outreach copy should include qualification bullets");
  assert.ok(email.body.includes(state.leads[0].specialtyNote));

  const weakReport = evaluateApplicationQuality({
    profile: state.profile,
    lead: state.leads[0],
    draft: {
      subject: "Bewerbung",
      salutation: "Sehr geehrte Damen und Herren,",
      paragraphs: ["Mit großem Interesse bewerbe ich mich hiermit."],
      closing: "Danke.",
      grammarFixesApplied: [],
      hallucinationWarnings: [],
    },
  });
  assert.ok(weakReport.totalScore < 70, `Expected weak draft < 70, got ${weakReport.totalScore}`);
  assert.equal(weakReport.checks.find((c) => c.id === "salutation")?.passed, false);
  assert.equal(weakReport.checks.find((c) => c.id === "style-orthography")?.passed, false);
});

test("Auth Security & Multi-Tenant Isolation - scrypt, HMAC tokens, open redirects & isolated user vaults", () => {
  const hash = hashPassword("StrongPass!2027");
  assert.ok(hash.startsWith("scrypt$"));
  assert.equal(verifyPassword("StrongPass!2027", hash), true);
  assert.equal(verifyPassword("WrongPass", hash), false);

  assert.equal(sanitizeRedirectPath("/vault?tab=1"), "/vault?tab=1");
  assert.equal(sanitizeRedirectPath("//evil.example/phish"), "/studio");
  assert.equal(sanitizeRedirectPath("https://evil.example"), "/studio");

  const token = signSessionToken({
    uid: "usr-test1234",
    email: "test@example.de",
    name: "Test Applicant",
    plan: "starter",
    provider: "credentials",
  });
  const verified = verifySessionToken(token);
  assert.equal(verified?.uid, "usr-test1234");
  assert.equal(verifySessionToken(`${token.slice(0, -2)}xx`), null, "Tampered token must fail");

  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "bf-auth-test-"));
  const prevDir = process.env.BEWERBFLOW_DATA_DIR;
  try {
    process.env.BEWERBFLOW_DATA_DIR = tmpRoot;
    const alice = createUserWithPassword({
      name: "Alice Schmidt",
      email: "alice@example.de",
      password: "Password123!",
    });
    const bob = createUserWithPassword({
      name: "Bob Weber",
      email: "bob@example.de",
      password: "Password456!",
    });

    assert.throws(
      () =>
        createUserWithPassword({
          name: "Duplicate",
          email: "ALICE@example.de",
          password: "Password123!",
        }),
      /EMAIL_EXISTS/
    );

    assert.equal(authenticateUserWithPassword({ email: "alice@example.de", password: "wrong" }), null);
    const authedAlice = authenticateUserWithPassword({ email: "alice@example.de", password: "Password123!" });
    assert.equal(authedAlice?.id, alice.id);

    const aliceVault = readVaultState(alice.id);
    writeVaultState(
      { ...aliceVault, profile: { ...aliceVault.profile, targetProfession: "Elektronikerin" } },
      alice.id
    );
    const aliceFileKey = storeUploadedFile(Buffer.from("%PDF-1.4\nAliceSecret"), "application/pdf", alice.id);

    const bobVault = readVaultState(bob.id);
    assert.notEqual(bobVault.profile.targetProfession, "Elektronikerin");
    assert.equal(bobVault.profile.fullName, "Bob Weber");
    assert.equal(readStoredFileBytes(aliceFileKey, bob.id), null, "Bob must never access Alice's stored upload");
  } finally {
    if (prevDir === undefined) delete process.env.BEWERBFLOW_DATA_DIR;
    else process.env.BEWERBFLOW_DATA_DIR = prevDir;
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});
