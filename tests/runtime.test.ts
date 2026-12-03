import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import * as XLSX from "xlsx";
import { PDFDocument } from "pdf-lib";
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
  buildDefaultVaultState,
  deleteStoredFile,
  detectAllowedMimeFromBytes,
  resolveSafeUploadPath,
  storeUploadedFile,
} from "@/lib/storage/repository";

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
