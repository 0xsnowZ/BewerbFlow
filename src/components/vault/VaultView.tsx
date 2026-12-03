"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Check,
  ExternalLink,
  FileText,
  Info,
  RotateCcw,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import { Navbar } from "@/components/landing/Navbar";
import { CandidateProfile, DocumentKind, VaultDocument } from "@/lib/schemas";
import { TimelineDiagnostic } from "@/lib/ocr/extractor";

const KIND_OPTIONS: { value: DocumentKind; label: string }[] = [
  { value: "diploma", label: "Diplom / Ausbildungsnachweis" },
  { value: "transcript", label: "Notenaufstellung / Zeugnis" },
  { value: "language_cert", label: "Sprachzertifikat (telc / Goethe)" },
  { value: "internship", label: "Praktikumsbescheinigung" },
  { value: "work_photo", label: "Arbeitsprobe (Praxis-Foto)" },
  { value: "portrait", label: "Bewerbungsfoto (Portrait)" },
  { value: "other", label: "Sonstiges Dokument" },
];

export function VaultView() {
  const [profile, setProfile] = useState<CandidateProfile | null>(null);
  const [documents, setDocuments] = useState<VaultDocument[]>([]);
  const [diagnostics, setDiagnostics] = useState<TimelineDiagnostic[]>([]);
  const [skillsText, setSkillsText] = useState("");
  const [uploadKind, setUploadKind] = useState<DocumentKind>("diploma");
  const [uploadCaption, setUploadCaption] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const applyVaultData = (data: {
    profile: CandidateProfile;
    documents?: VaultDocument[];
    diagnostics?: TimelineDiagnostic[];
  }) => {
    setProfile(data.profile);
    setSkillsText((data.profile?.skills || []).join(", "));
    setDocuments(data.documents || []);
    setDiagnostics(data.diagnostics || []);
  };

  const loadVault = async () => {
    const res = await fetch("/api/vault");
    if (!res.ok) return;
    const data = await res.json();
    applyVaultData(data);
  };

  useEffect(() => {
    let active = true;
    fetch("/api/vault")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setProfile(data.profile);
        setSkillsText((data.profile?.skills || []).join(", "));
        setDocuments(data.documents || []);
        setDiagnostics(data.diagnostics || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const flashStatus = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(null), 3200);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    try {
      const nextProfile: CandidateProfile = {
        ...profile,
        skills: skillsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      };
      const res = await fetch("/api/vault", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile: nextProfile }),
      });
      const data = await res.json();
      if (res.ok) {
        setProfile(data.profile);
        setDiagnostics(data.diagnostics || []);
        flashStatus("Profil & Qualifikationen im Tresor gespeichert.");
      } else {
        flashStatus(`Fehler: ${data.error}`);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("kind", uploadKind);
        if (uploadCaption) fd.append("caption", uploadCaption);
        const res = await fetch("/api/vault/upload", { method: "POST", body: fd });
        const data = await res.json();
        if (!res.ok) {
          flashStatus(`Upload-Fehler (${file.name}): ${data.error}`);
        } else {
          flashStatus(`OCR abgeschlossen: ${data.document.originalName} (${data.document.ocr?.engine || "ok"})`);
        }
      }
      setUploadCaption("");
      await loadVault();
    } finally {
      setUploading(false);
    }
  };

  const handleDocPatch = async (id: string, patch: Partial<VaultDocument>) => {
    await fetch(`/api/vault/documents/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    await loadVault();
  };

  const handleDeleteDoc = async (id: string) => {
    await fetch(`/api/vault/documents/${id}`, { method: "DELETE" });
    await loadVault();
    flashStatus("Dokument aus Tresor & Speicher gelöscht.");
  };

  const moveDoc = async (idx: number, dir: -1 | 1) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= documents.length) return;
    const reordered = [...documents];
    const [item] = reordered.splice(idx, 1);
    reordered.splice(targetIdx, 0, item);
    const indexed = reordered.map((d, i) => ({ ...d, sortOrder: i }));
    setDocuments(indexed);
    await fetch("/api/vault", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ documents: indexed }),
    });
  };

  const handleResetDemo = async () => {
    const res = await fetch("/api/vault", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "resetDemo" }),
    });
    if (res.ok) {
      await loadVault();
      flashStatus("Demo-Portfolio wiederhergestellt.");
    }
  };

  return (
    <>
      <Navbar activePath="/vault" />

      <main className="relative z-10 mx-auto max-w-[1400px] px-4 pt-24 pb-20 md:px-8 md:pt-28">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#dad6c9] pb-5">
          <div>
            <div className="eyebrow mb-2">Candidate Vault &amp; OCR Intake</div>
            <h1 className="text-[28px] font-extrabold tracking-[-0.03em] text-[#0d0d10] md:text-[36px]">
              Zeugnisse, Fotos &amp; Stammdaten-Tresor
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {statusMsg && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#bfd58f] px-3.5 py-1.5 text-[12px] font-semibold text-[#0d0d10]">
                <Check className="h-3.5 w-3.5" /> {statusMsg}
              </span>
            )}
            <button
              type="button"
              onClick={handleResetDemo}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#dad6c9] bg-white px-4 py-2 text-[12.5px] font-semibold text-[#2a2a2d] hover:border-[#0d0d10]"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset Sample
            </button>
            <Link
              href="/studio"
              className="obsidian-pill inline-flex items-center gap-2 px-5 py-2.5 text-[13px] font-semibold no-underline"
            >
              <span>Weiter zum DIN 5008 Studio</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </header>

        <div className="grid grid-cols-1 gap-7 lg:grid-cols-[1.05fr_1fr]">
          {/* LEFT: PROFILE FORM */}
          <form onSubmit={handleSaveProfile} className="tactile-card space-y-4 p-6 md:p-7">
            <div className="flex items-center justify-between">
              <h2 className="text-[19px] font-bold tracking-tight text-[#0d0d10]">
                Bewerberprofil (Ground-Truth für KI)
              </h2>
              <button
                type="submit"
                disabled={saving || !profile}
                className="obsidian-pill inline-flex cursor-pointer items-center gap-1.5 px-4 py-2 text-[12.5px] font-semibold disabled:opacity-50"
              >
                <Save className="h-3.5 w-3.5" /> {saving ? "Speichert..." : "Speichern"}
              </button>
            </div>

            {profile && (
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {[
                  { key: "fullName", label: "Vollständiger Name", span: false },
                  { key: "birthDate", label: "Geburtsdatum", span: false },
                  { key: "email", label: "E-Mail", span: false },
                  { key: "phone", label: "Telefon", span: false },
                  { key: "address", label: "Wohnort / Adresse", span: false },
                  { key: "drivingLicense", label: "Führerschein", span: false },
                  { key: "targetProfession", label: "Ziel-Ausbildungsberuf", span: true },
                  { key: "germanCert", label: "Sprachzertifikat", span: true },
                  { key: "vocationalDiploma", label: "Berufsabschluss / Diplom", span: true },
                  { key: "activeContinuation", label: "Aktuelle Weiterbildung", span: true },
                  { key: "internship", label: "Praxiserfahrung / Praktikum", span: true },
                ].map((field) => (
                  <label
                    key={field.key}
                    className={`flex flex-col gap-1 text-[12px] font-semibold text-[#2a2a2d] ${
                      field.span ? "sm:col-span-2" : ""
                    }`}
                  >
                    <span>{field.label}</span>
                    <input
                      type="text"
                      value={(profile[field.key as keyof CandidateProfile] as string) || ""}
                      onChange={(e) =>
                        setProfile({ ...profile, [field.key]: e.target.value })
                      }
                      className="rounded-xl border border-[#dad6c9] bg-[#f7f5f0] px-3 py-2 text-[13px] font-normal text-[#0d0d10] outline-none focus:border-[#0d0d10]"
                    />
                  </label>
                ))}

                <label className="flex flex-col gap-1 text-[12px] font-semibold text-[#2a2a2d] sm:col-span-2">
                  <span>Kompetenzen (kommagetrennt)</span>
                  <input
                    type="text"
                    value={skillsText}
                    onChange={(e) => setSkillsText(e.target.value)}
                    className="rounded-xl border border-[#dad6c9] bg-[#f7f5f0] px-3 py-2 text-[13px] font-normal text-[#0d0d10] outline-none focus:border-[#0d0d10]"
                  />
                </label>
              </div>
            )}
          </form>

          {/* RIGHT: OCR UPLOAD & ATTACHMENTS ORDER */}
          <div className="space-y-6">
            {/* Diagnostics */}
            {diagnostics.length > 0 && (
              <div className="space-y-2.5">
                {diagnostics.map((d, i) => (
                  <div
                    key={i}
                    className={`flex items-start gap-3 rounded-2xl border p-3.5 text-[12.5px] ${
                      d.severity === "warning"
                        ? "border-amber-300 bg-amber-50 text-amber-950"
                        : "border-[#dad6c9] bg-white text-[#2a2a2d]"
                    }`}
                  >
                    {d.severity === "warning" ? (
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    ) : (
                      <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#5c7838]" />
                    )}
                    <div>
                      <div className="font-bold">{d.title}</div>
                      <div className="mt-0.5 opacity-90">{d.detail}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Upload Box */}
            <div className="tactile-card p-6">
              <h2 className="text-[18px] font-bold text-[#0d0d10]">
                Dokumente &amp; Fotos hochladen (OCR + PDF-Merge)
              </h2>
              <p className="mt-1 text-[12.5px] text-[#5c5a54]">
                Unterstützt PDF (Zeugnisse, telc B2, OFPPT), PNG &amp; JPG (Bewerbungsfoto, Arbeitsproben). Max. 15 MB.
              </p>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <select
                  value={uploadKind}
                  onChange={(e) => setUploadKind(e.target.value as DocumentKind)}
                  aria-label="Document type"
                  className="rounded-xl border border-[#dad6c9] bg-[#f7f5f0] px-3 py-2 text-[13px] font-medium text-[#0d0d10] outline-none"
                >
                  {KIND_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="Bildunterschrift / Notiz (optional)"
                  value={uploadCaption}
                  onChange={(e) => setUploadCaption(e.target.value)}
                  className="rounded-xl border border-[#dad6c9] bg-[#f7f5f0] px-3 py-2 text-[13px] text-[#0d0d10] outline-none focus:border-[#0d0d10]"
                />
              </div>

              <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#dad6c9] bg-[#f7f5f0] p-6 text-center transition hover:border-[#0d0d10]">
                <Upload className="h-6 w-6 text-[#5c7838]" />
                <span className="mt-2 text-[13.5px] font-bold text-[#0d0d10]">
                  {uploading ? "OCR-Analyse & Speicherung läuft..." : "Dateien hier ablegen oder auswählen"}
                </span>
                <span className="mt-0.5 text-[11.5px] text-[#8a8780]">
                  PDF-Text &amp; gescannte Urkunden werden lokal per pdftotext / Tesseract analysiert
                </span>
                <input
                  type="file"
                  multiple
                  accept=".pdf,.png,.jpg,.jpeg,.webp"
                  onChange={(e) => handleUpload(e.target.files)}
                  className="hidden"
                />
              </label>
            </div>

            {/* Uploaded List */}
            <div className="tactile-card p-6">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-[16px] font-bold text-[#0d0d10]">
                  Anlagen-Reihenfolge ({documents.length})
                </h3>
                <span className="text-[11.5px] text-[#8a8780]">Aktive Anlagen werden ins PDF gemerged</span>
              </div>

              {documents.length === 0 ? (
                <div className="rounded-2xl bg-[#f7f5f0] p-5 text-center text-[13px] text-[#5c5a54]">
                  Noch keine Dateien hochgeladen. Demo-Daten im Studio funktionieren auch sofort ohne Upload.
                </div>
              ) : (
                <div className="space-y-3">
                  {documents.map((doc, idx) => (
                    <div
                      key={doc.id}
                      className="rounded-2xl border border-[#dad6c9] bg-[#f7f5f0] p-3.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex min-w-0 items-start gap-2.5">
                          <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[#5c7838]" />
                          <div className="min-w-0">
                            <div className="truncate text-[13px] font-bold text-[#0d0d10]">
                              {doc.originalName}
                            </div>
                            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[#5c5a54]">
                              <span className="rounded bg-white px-1.5 py-0.5 font-semibold text-[#0d0d10]">
                                {doc.kind}
                              </span>
                              <span>{(doc.sizeBytes / 1024).toFixed(0)} KB</span>
                              {doc.ocr?.engine && (
                                <span className="rounded bg-[#bfd58f]/60 px-1.5 py-0.5 font-semibold text-[#354b19]">
                                  OCR: {doc.ocr.engine}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => moveDoc(idx, -1)}
                            disabled={idx === 0}
                            className="cursor-pointer rounded-lg p-1 text-[#2a2a2d] hover:bg-white disabled:opacity-30"
                            title="Move up"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveDoc(idx, 1)}
                            disabled={idx === documents.length - 1}
                            className="cursor-pointer rounded-lg p-1 text-[#2a2a2d] hover:bg-white disabled:opacity-30"
                            title="Move down"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <a
                            href={`/api/vault/documents/${doc.id}`}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-lg p-1 text-[#2a2a2d] hover:bg-white"
                            title="Preview file"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                          <button
                            type="button"
                            onClick={() => handleDeleteDoc(doc.id)}
                            className="cursor-pointer rounded-lg p-1 text-red-700 hover:bg-red-50"
                            title="Delete file"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {doc.ocr?.credentialTitle && (
                        <div className="mt-2 rounded-xl bg-white px-3 py-2 text-[11.5px] text-[#2a2a2d]">
                          <strong>Erkannt:</strong> {doc.ocr.credentialTitle}
                          {doc.ocr.gradeOrScore ? ` · Note: ${doc.ocr.gradeOrScore}` : ""}
                          {doc.ocr.institution ? ` · ${doc.ocr.institution}` : ""}
                        </div>
                      )}

                      <div className="mt-2.5 flex items-center justify-between gap-3">
                        <label className="inline-flex cursor-pointer items-center gap-2 text-[11.5px] font-medium text-[#2a2a2d]">
                          <input
                            type="checkbox"
                            checked={doc.includeInBundle}
                            onChange={(e) =>
                              handleDocPatch(doc.id, { includeInBundle: e.target.checked })
                            }
                            className="accent-[#0d0d10]"
                          />
                          <span>Ins PDF-Paket aufnehmen</span>
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
