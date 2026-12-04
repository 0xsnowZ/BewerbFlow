"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  ExternalLink,
  FileText,
  Info,
  RotateCcw,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import { Navbar } from "@/components/landing/Navbar";
import { FloatingToast } from "@/components/ui/FloatingToast";
import { MobileWorkspaceNav } from "@/components/ui/MobileWorkspaceNav";
import { WorkspaceSteps } from "@/components/ui/WorkspaceSteps";
import { useLanguage } from "@/components/ui/LanguageProvider";
import { CandidateProfile, DocumentKind, VaultDocument } from "@/lib/schemas";
import { TimelineDiagnostic } from "@/lib/ocr/extractor";

const KIND_KEYS: DocumentKind[] = [
  "diploma",
  "transcript",
  "language_cert",
  "internship",
  "work_photo",
  "portrait",
  "other",
];

export function VaultView() {
  const router = useRouter();
  const { t, dir } = useLanguage();
  const vt = t.vault;
  const isRtl = dir === "rtl";
  const [profile, setProfile] = useState<CandidateProfile | null>(null);
  const [documents, setDocuments] = useState<VaultDocument[]>([]);
  const [diagnostics, setDiagnostics] = useState<TimelineDiagnostic[]>([]);
  const [skillsText, setSkillsText] = useState("");
  const [uploadKind, setUploadKind] = useState<DocumentKind>("diploma");
  const [uploadCaption, setUploadCaption] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const profileFields = [
    profile?.fullName,
    profile?.email,
    profile?.phone,
    profile?.address,
    profile?.targetProfession,
    profile?.germanCert,
    profile?.vocationalDiploma,
    profile?.internship,
  ];
  const filledCount = profileFields.filter((v) => typeof v === "string" && v.trim().length > 0).length;
  const readinessPct = profile ? Math.round((filledCount / profileFields.length) * 100) : 0;
  const includedDocsCount = documents.filter((d) => d.includeInBundle).length;
  const warningDiagnosticsCount = diagnostics.filter((d) => d.severity === "warning").length;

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
    if (res.status === 401) {
      router.replace("/login?from=/vault");
      return;
    }
    if (!res.ok) return;
    const data = await res.json();
    applyVaultData(data);
  };

  useEffect(() => {
    let active = true;
    fetch("/api/vault")
      .then((res) => {
        if (res.status === 401) {
          router.replace("/login?from=/vault");
          return null;
        }
        return res.ok ? res.json() : null;
      })
      .then((data) => {
        if (!active || !data) return;
        setProfile(data.profile);
        setSkillsText((data.profile?.skills || []).join(", "));
        setDocuments(data.documents || []);
        setDiagnostics(data.diagnostics || []);
      })
      .catch(() => { });
    return () => {
      active = false;
    };
  }, [router]);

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
        flashStatus(vt.savedMsg);
      } else {
        flashStatus(`${data.error}`);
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
        const data = await res.json().catch(() => ({
          error:
            res.status === 413
              ? "File exceeds 4.5 MB Vercel request limit"
              : res.statusText || "Upload error",
        }));
        if (!res.ok) {
          flashStatus(`${file.name}: ${data.error}`);
        } else {
          flashStatus(`${vt.ocrDetected}: ${data.document.originalName} (${data.document.ocr?.engine || "ok"})`);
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
    flashStatus(vt.deletedMsg);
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
      flashStatus(vt.resetMsg);
    }
  };

  return (
    <>
      <Navbar activePath="/vault" />

      <main className="pb-mobile-dock relative z-10 mx-auto max-w-[1400px] px-4 pt-20 pb-20 sm:pt-24 md:px-8 md:pt-28">
        <WorkspaceSteps currentStep="vault" />

        <header className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[#dad6c9] pb-5">
          <div>
            <div className="eyebrow mb-2">{vt.eyebrow}</div>
            <h1 className="text-[24px] font-extrabold tracking-[-0.03em] text-[#0d0d10] sm:text-[28px] md:text-[36px]">
              {vt.title}
            </h1>
          </div>

          <div className="flex w-full flex-wrap items-center gap-2.5 sm:w-auto">
            <button
              type="button"
              onClick={handleResetDemo}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border border-[#dad6c9] bg-white px-4 py-2 text-[12.5px] font-semibold text-[#2a2a2d] hover:border-[#0d0d10]"
            >
              <RotateCcw className="h-3.5 w-3.5" /> {vt.resetBtn}
            </button>
            <Link
              href="/studio"
              className="obsidian-pill ms-auto inline-flex min-h-[40px] items-center gap-2 px-5 py-2.5 text-[13px] font-semibold no-underline sm:ms-0"
            >
              <span>{vt.nextStudioBtn}</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </header>

        {/* Compact Vault Readiness Summary */}
        <section className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-[#dad6c9] bg-white/90 px-4 py-3 shadow-xs">
            <div className="text-[11px] font-semibold text-[#5c5a54]">{vt.readinessLabel}</div>
            <div className="mt-1 flex items-baseline gap-2" dir="ltr">
              <span className="text-[22px] font-extrabold tracking-[-0.03em] text-[#0d0d10]">
                {profile ? `${readinessPct}%` : "—"}
              </span>
              {profile && (
                <span className="rounded-full bg-[#bfd58f]/65 px-2 py-0.5 text-[10px] font-bold text-[#22320e]">
                  {filledCount}/{profileFields.length}
                </span>
              )}
            </div>
          </div>
          <div className="rounded-2xl border border-[#dad6c9] bg-white/90 px-4 py-3 shadow-xs">
            <div className="text-[11px] font-semibold text-[#5c5a54]">{vt.docsCountLabel}</div>
            <div className="mt-1 text-[22px] font-extrabold tracking-[-0.03em] text-[#0d0d10]" dir="ltr">
              {documents.length}
            </div>
          </div>
          <div className="rounded-2xl border border-[#dad6c9] bg-white/90 px-4 py-3 shadow-xs">
            <div className="text-[11px] font-semibold text-[#5c5a54]">{vt.includedLabel}</div>
            <div className="mt-1 text-[22px] font-extrabold tracking-[-0.03em] text-[#5c7838]" dir="ltr">
              {includedDocsCount}
            </div>
          </div>
          <div className="rounded-2xl border border-[#dad6c9] bg-white/90 px-4 py-3 shadow-xs">
            <div className="text-[11px] font-semibold text-[#5c5a54]">{vt.diagnosticsLabel}</div>
            <div className="mt-1 flex items-center gap-2" dir="ltr">
              <span className={`text-[22px] font-extrabold tracking-[-0.03em] ${warningDiagnosticsCount > 0 ? "text-amber-700" : "text-[#0d0d10]"}`}>
                {diagnostics.length}
              </span>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 gap-7 lg:grid-cols-[1.05fr_1fr]">
          {/* LEFT: PROFILE FORM */}
          <form onSubmit={handleSaveProfile} className="tactile-card space-y-5 p-6 md:p-7">
            <div className="flex items-center justify-between">
              <h2 className="text-[19px] font-bold tracking-tight text-[#0d0d10]">
                {vt.profileHeading}
              </h2>
              <button
                type="submit"
                disabled={saving || !profile}
                className="obsidian-pill inline-flex cursor-pointer items-center gap-1.5 px-4 py-2 text-[12.5px] font-semibold disabled:opacity-50"
              >
                <Save className="h-3.5 w-3.5" /> {saving ? vt.savingBtn : vt.saveBtn}
              </button>
            </div>

            {!profile ? (
              <div className="space-y-3 py-2" aria-label={vt.loadingLabel}>
                <div className="text-[12px] font-medium text-[#8a8780]">{vt.loadingLabel}</div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <div key={n} className="h-14 animate-pulse rounded-xl bg-[#f4f1ec]" />
                  ))}
                  <div className="h-14 animate-pulse rounded-xl bg-[#f4f1ec] sm:col-span-2" />
                  <div className="h-14 animate-pulse rounded-xl bg-[#f4f1ec] sm:col-span-2" />
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div>
                  <div className="mb-3 border-b border-[#efede8] pb-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#8a8780]">
                    {vt.groupPersonal}
                  </div>
                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    {[
                      { key: "fullName", label: vt.fields.fullName },
                      { key: "birthDate", label: vt.fields.birthDate },
                      { key: "email", label: vt.fields.email },
                      { key: "phone", label: vt.fields.phone },
                      { key: "address", label: vt.fields.address },
                      { key: "drivingLicense", label: vt.fields.drivingLicense },
                    ].map((field) => (
                      <label key={field.key} className="flex flex-col gap-1 text-[12px] font-semibold text-[#2a2a2d]">
                        <span>{field.label}</span>
                        <input
                          type="text"
                          value={(profile[field.key as keyof CandidateProfile] as string) || ""}
                          onChange={(e) => setProfile({ ...profile, [field.key]: e.target.value })}
                          className="rounded-xl border border-[#dad6c9] bg-[#f7f5f0] px-3 py-2 text-[13px] font-normal text-[#0d0d10] outline-none transition focus:border-[#0d0d10] focus:bg-white"
                        />
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-3 border-b border-[#efede8] pb-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#8a8780]">
                    {vt.groupCareer}
                  </div>
                  <div className="grid grid-cols-1 gap-3.5">
                    {[
                      { key: "targetProfession", label: vt.fields.targetProfession },
                      { key: "germanCert", label: vt.fields.germanCert },
                    ].map((field) => (
                      <label key={field.key} className="flex flex-col gap-1 text-[12px] font-semibold text-[#2a2a2d]">
                        <span>{field.label}</span>
                        <input
                          type="text"
                          value={(profile[field.key as keyof CandidateProfile] as string) || ""}
                          onChange={(e) => setProfile({ ...profile, [field.key]: e.target.value })}
                          className="rounded-xl border border-[#dad6c9] bg-[#f7f5f0] px-3 py-2 text-[13px] font-normal text-[#0d0d10] outline-none transition focus:border-[#0d0d10] focus:bg-white"
                        />
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-3 border-b border-[#efede8] pb-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#8a8780]">
                    {vt.groupExperience}
                  </div>
                  <div className="grid grid-cols-1 gap-3.5">
                    {[
                      { key: "vocationalDiploma", label: vt.fields.vocationalDiploma },
                      { key: "activeContinuation", label: vt.fields.activeContinuation },
                      { key: "internship", label: vt.fields.internship },
                    ].map((field) => (
                      <label key={field.key} className="flex flex-col gap-1 text-[12px] font-semibold text-[#2a2a2d]">
                        <span>{field.label}</span>
                        <input
                          type="text"
                          value={(profile[field.key as keyof CandidateProfile] as string) || ""}
                          onChange={(e) => setProfile({ ...profile, [field.key]: e.target.value })}
                          className="rounded-xl border border-[#dad6c9] bg-[#f7f5f0] px-3 py-2 text-[13px] font-normal text-[#0d0d10] outline-none transition focus:border-[#0d0d10] focus:bg-white"
                        />
                      </label>
                    ))}

                    <label className="flex flex-col gap-1 text-[12px] font-semibold text-[#2a2a2d]">
                      <span>{vt.fields.skills}</span>
                      <input
                        type="text"
                        value={skillsText}
                        onChange={(e) => setSkillsText(e.target.value)}
                        className="rounded-xl border border-[#dad6c9] bg-[#f7f5f0] px-3 py-2 text-[13px] font-normal text-[#0d0d10] outline-none transition focus:border-[#0d0d10] focus:bg-white"
                      />
                    </label>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={saving || !profile}
                  className="obsidian-pill mt-2 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 py-2.5 text-[13px] font-semibold disabled:opacity-50 md:hidden"
                >
                  <Save className="h-4 w-4" /> {saving ? vt.savingBtn : vt.saveBtn}
                </button>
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
                    className={`flex items-start gap-3 rounded-2xl border p-3.5 text-[12.5px] ${d.severity === "warning"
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
              <h2 className="text-[18px] font-bold text-[#0d0d10]">{vt.uploadTitle}</h2>
              <p className="mt-1 text-[12.5px] text-[#5c5a54]">{vt.uploadDesc}</p>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <select
                  value={uploadKind}
                  onChange={(e) => setUploadKind(e.target.value as DocumentKind)}
                  aria-label="Document type"
                  className="rounded-xl border border-[#dad6c9] bg-[#f7f5f0] px-3 py-2 text-[13px] font-medium text-[#0d0d10] outline-none"
                >
                  {KIND_KEYS.map((k) => (
                    <option key={k} value={k}>
                      {vt.kinds[k]}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder={vt.captionPlaceholder}
                  value={uploadCaption}
                  onChange={(e) => setUploadCaption(e.target.value)}
                  className="rounded-xl border border-[#dad6c9] bg-[#f7f5f0] px-3 py-2 text-[13px] text-[#0d0d10] outline-none focus:border-[#0d0d10]"
                />
              </div>

              <label
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOver(false);
                  handleUpload(e.dataTransfer.files);
                }}
                className={`mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition ${
                  dragOver
                    ? "border-[#5c7838] bg-[#bfd58f]/20"
                    : "border-[#dad6c9] bg-[#f7f5f0] hover:border-[#0d0d10]"
                }`}
              >
                <Upload className="h-6 w-6 text-[#5c7838]" />
                <span className="mt-2 text-[13.5px] font-bold text-[#0d0d10]">
                  {uploading ? vt.dropUploading : vt.dropTitle}
                </span>
                <span className="mt-0.5 text-[11.5px] text-[#8a8780]">{vt.dropSub}</span>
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
                  {vt.orderTitle} ({documents.length})
                </h3>
                <span className="text-[11.5px] text-[#8a8780]">{vt.orderSub}</span>
              </div>

              {documents.length === 0 ? (
                <div className="rounded-2xl bg-[#f7f5f0] p-5 text-center text-[13px] text-[#5c5a54]">
                  {vt.emptyDocs}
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
                            <div className="truncate text-[13px] font-bold text-[#0d0d10]" dir="ltr">
                              {doc.originalName}
                            </div>
                            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[#5c5a54]">
                              <span className="rounded bg-white px-1.5 py-0.5 font-semibold text-[#0d0d10]">
                                {vt.kinds[doc.kind] || doc.kind}
                              </span>
                              <span dir="ltr">{(doc.sizeBytes / 1024).toFixed(0)} KB</span>
                              {doc.ocr?.engine && (
                                <span className="rounded bg-[#bfd58f]/60 px-1.5 py-0.5 font-semibold text-[#354b19]" dir="ltr">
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
                            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#2a2a2d] hover:bg-white disabled:opacity-30"
                            title="Move up"
                            aria-label="Move up"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveDoc(idx, 1)}
                            disabled={idx === documents.length - 1}
                            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#2a2a2d] hover:bg-white disabled:opacity-30"
                            title="Move down"
                            aria-label="Move down"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <a
                            href={`/api/vault/documents/${doc.id}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#2a2a2d] hover:bg-white"
                            title="Preview file"
                            aria-label="Preview file"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                          <button
                            type="button"
                            onClick={() => handleDeleteDoc(doc.id)}
                            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-red-700 hover:bg-red-50"
                            title="Delete file"
                            aria-label="Delete file"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {doc.ocr?.credentialTitle && (
                        <div className={`mt-2 rounded-xl bg-white px-3 py-2 text-[11.5px] text-[#2a2a2d] ${isRtl ? "text-start" : ""}`}>
                          <strong>{vt.ocrDetected}:</strong> <span dir="ltr">{doc.ocr.credentialTitle}</span>
                          {doc.ocr.gradeOrScore ? <span dir="ltr"> · {doc.ocr.gradeOrScore}</span> : ""}
                          {doc.ocr.institution ? <span dir="ltr"> · {doc.ocr.institution}</span> : ""}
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
                          <span>{vt.includeToggle}</span>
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
      <FloatingToast message={statusMsg} />
      <MobileWorkspaceNav activePath="/vault" />
    </>
  );
}
