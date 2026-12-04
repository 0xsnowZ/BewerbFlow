"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Download,
  FileCheck2,
  FileSpreadsheet,
  FolderUp,
  PencilLine,
  Printer,
  Search,
  ShieldAlert,
  Sparkles,
  Wand2,
} from "lucide-react";
import { Navbar } from "@/components/landing/Navbar";
import { Din5008PreviewSheet } from "@/components/studio/Din5008PreviewSheet";
import { FloatingToast } from "@/components/ui/FloatingToast";
import { MobileWorkspaceNav } from "@/components/ui/MobileWorkspaceNav";
import { WorkspaceSteps } from "@/components/ui/WorkspaceSteps";
import { useLanguage } from "@/components/ui/LanguageProvider";
import { evaluateApplicationQuality } from "@/lib/bewerbung/quality";
import {
  buildGenericLandingLetter,
  LANDING_GENERIC_AUDIT_FIXES,
  LANDING_GENERIC_CANDIDATE,
  PacketTabId,
  SAMPLE_LEADS,
} from "@/lib/sample-portfolio";
import { ApplicationDraft, CandidateProfile, TargetLead, VaultDocument } from "@/lib/schemas";

const TAB_ORDER: PacketTabId[] = ["deckblatt", "anschreibe", "lebenslauf", "arbeitsproben"];

export function StudioView({ initialTab = "anschreibe" }: { initialTab?: PacketTabId }) {
  const router = useRouter();
  const { lang, t, dir } = useLanguage();
  const st = t.studio;
  const isRtl = dir === "rtl";
  const [activeTab, setActiveTab] = useState<PacketTabId>(initialTab);
  const [profile, setProfile] = useState<CandidateProfile | undefined>(undefined);
  const [documents, setDocuments] = useState<VaultDocument[]>([]);
  const [leads, setLeads] = useState<TargetLead[]>(
    SAMPLE_LEADS.map((l) => ({ ...l, phone: "" }))
  );
  const [selectedLeadId, setSelectedLeadId] = useState(SAMPLE_LEADS[0].id);
  const [showRawMistakes, setShowRawMistakes] = useState(false);

  const [sections, setSections] = useState({
    deckblatt: true,
    anschreibe: true,
    lebenslauf: true,
    arbeitsproben: true,
  });

  const [customFocus, setCustomFocus] = useState("");
  const [leadFilter, setLeadFilter] = useState("");
  const [vaultLoading, setVaultLoading] = useState(true);
  const [editingLetter, setEditingLetter] = useState(false);
  const [inspectorTab, setInspectorTab] = useState<"quality" | "details">("quality");
  const [draftsByLead, setDraftsByLead] = useState<Record<string, ApplicationDraft>>({});
  const [generating, setGenerating] = useState(false);
  const [compiling, setCompiling] = useState(false);
  const [importing, setImporting] = useState(false);
  const [bundleReport, setBundleReport] = useState<{
    pages: number;
    sizeKb: number;
    underLimit: boolean;
    breakdown: Array<{ name: string; sizeBytes: number; pageCount: number }>;
  } | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    fetch("/api/vault")
      .then((r) => {
        if (r.status === 401) {
          router.replace("/login?from=/studio");
          return null;
        }
        return r.ok ? r.json() : null;
      })
      .then((data) => {
        if (!data) return;
        if (data.profile) setProfile(data.profile);
        if (Array.isArray(data.documents)) setDocuments(data.documents);
        if (Array.isArray(data.leads) && data.leads.length > 0) {
          setLeads(data.leads);
          setSelectedLeadId(data.leads[0].id);
        }
      })
      .catch(() => { })
      .finally(() => setVaultLoading(false));
  }, [router]);

  const selectedLead = leads.find((l) => l.id === selectedLeadId) || leads[0];
  const filteredLeads = leads.filter((l) => {
    const q = leadFilter.trim().toLowerCase();
    if (!q) return true;
    return `${l.company} ${l.city} ${l.sourcePortal}`.toLowerCase().includes(q);
  });
  const effectiveProfile = profile || LANDING_GENERIC_CANDIDATE;
  const fallbackDraft = buildGenericLandingLetter({
    ...selectedLead,
    website: selectedLead.website || "",
    sourcePortal: selectedLead.sourcePortal || "AutoAzubi",
  });
  const activeDraft: ApplicationDraft = draftsByLead[selectedLead.id] || {
    ...fallbackDraft,
    verifiedFactsUsed: [],
    grammarFixesApplied: [],
    hallucinationWarnings: [],
    provider: "grounded-local" as const,
  };

  const updateActiveDraft = (patch: Partial<ApplicationDraft>) => {
    setDraftsByLead((prev) => ({
      ...prev,
      [selectedLead.id]: {
        ...activeDraft,
        ...patch,
      },
    }));
  };

  const qualityReport = evaluateApplicationQuality({
    profile: effectiveProfile,
    lead: selectedLead,
    draft: activeDraft,
    documents,
    bundleSizeBytes: bundleReport ? bundleReport.sizeKb * 1024 : undefined,
  });

  const handleCopyLetter = async () => {
    const text = [
      activeDraft.subject,
      "",
      activeDraft.salutation,
      "",
      ...activeDraft.paragraphs,
      "",
      activeDraft.closing,
    ].join("\n\n");
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(text).catch(() => {});
      notify(st.copiedLetterMsg);
    }
  };

  const handleImportLeads = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setImporting(true);
    try {
      const fd = new FormData();
      fd.append("file", fileList[0]);
      const res = await fetch("/api/leads/import", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        notify(`${st.msgImportFailed}: ${data.error}`);
      } else {
        setLeads(data.leads);
        setSelectedLeadId(data.leads[0].id);
        notify(`${data.count} ${st.msgLeadsImported}`);
      }
    } finally {
      setImporting(false);
    }
  };

  const handleGenerateDraft = async () => {
    setGenerating(true);
    try {
      const res = await fetch("/api/generate-draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lead: selectedLead, customFocus }),
      });
      const data = await res.json();
      if (res.ok) {
        setDraftsByLead((prev) => ({ ...prev, [selectedLead.id]: data }));
        setShowRawMistakes(false);
        setActiveTab("anschreibe");
        notify(`${st.msgDraftReady} (${data.provider})`);
      } else {
        notify(`${st.msgImportFailed}: ${data.error}`);
      }
    } finally {
      setGenerating(false);
    }
  };

  const handleCompilePdf = async () => {
    setCompiling(true);
    try {
      const res = await fetch("/api/pdf/compile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lead: selectedLead,
          draft: {
            subject: activeDraft.subject,
            salutation: activeDraft.salutation,
            paragraphs: activeDraft.paragraphs,
            closing: activeDraft.closing,
          },
          sections,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        notify(`${st.msgPdfFailed}: ${err.error || res.statusText}`);
        return;
      }

      const pages = Number(res.headers.get("X-BewerbFlow-Pages") || "0");
      const sizeBytes = Number(res.headers.get("X-BewerbFlow-Size-Bytes") || "0");
      const underLimit = res.headers.get("X-BewerbFlow-Under-Limit") !== "false";
      let breakdown: Array<{ name: string; sizeBytes: number; pageCount: number }> = [];
      try {
        const rawBk = res.headers.get("X-BewerbFlow-Breakdown");
        if (rawBk) breakdown = JSON.parse(rawBk);
      } catch {
        breakdown = [];
      }
      setBundleReport({ pages, sizeKb: Math.round(sizeBytes / 1024), underLimit, breakdown });

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Bewerbung_${selectedLead.company.replace(/[^a-zA-Z0-9_-]+/g, "_")}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      notify(`${st.msgPdfCompiled} (${pages} p · ${(sizeBytes / 1024).toFixed(0)} KB)`);
    } finally {
      setCompiling(false);
    }
  };

  const activeName = vaultLoading ? st.titleSuffix : `${effectiveProfile.fullName} · ${st.titleSuffix}`;
  const activeCertCount = documents.filter(
    (d) => d.kind !== "portrait" && d.kind !== "work_photo" && d.includeInBundle
  ).length;

  return (
    <>
      <Navbar activePath="/studio" />

      <main className="pb-mobile-dock relative z-10 mx-auto max-w-[1440px] px-4 pt-20 pb-20 sm:pt-24 md:px-8 md:pt-28">
        <WorkspaceSteps currentStep="studio" />

        {/* Top studio bar */}
        <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#dad6c9] pb-4 md:mb-6 md:pb-5">
          <div>
            <div className="eyebrow mb-1.5">{st.eyebrow}</div>
            <h1 className="text-[22px] font-extrabold tracking-[-0.03em] text-[#0d0d10] sm:text-[26px] md:text-[32px]">
              {activeName}
            </h1>
          </div>

          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:gap-2.5">
            <Link
              href="/vault"
              className="hidden items-center gap-1.5 rounded-full border border-[#dad6c9] bg-white px-4 py-2 text-[12.5px] font-semibold text-[#0d0d10] no-underline hover:border-[#0d0d10] sm:inline-flex"
            >
              <FolderUp className="h-3.5 w-3.5 text-[#5c7838]" />
              <span>{st.vaultBtn} ({documents.length})</span>
            </Link>

            <button
              type="button"
              onClick={() => setShowRawMistakes((v) => !v)}
              className={`min-h-[38px] cursor-pointer rounded-full border px-3.5 py-2 text-[12px] font-semibold transition sm:px-4 sm:text-[12.5px] ${showRawMistakes
                ? "border-amber-400 bg-amber-100 text-amber-950"
                : "border-[#dad6c9] bg-white text-[#2a2a2d] hover:border-[#0d0d10]"
                }`}
            >
              {showRawMistakes ? st.showingFlaws : st.compareAudit}
            </button>

            <button
              type="button"
              onClick={() => typeof window !== "undefined" && window.print()}
              className="hidden min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-[#dad6c9] bg-white px-4 py-2 text-[12.5px] font-semibold text-[#0d0d10] hover:border-[#0d0d10] md:inline-flex"
            >
              <Printer className="h-3.5 w-3.5" /> {st.printBtn}
            </button>

            <button
              type="button"
              onClick={handleCompilePdf}
              disabled={compiling}
              className="obsidian-pill ms-auto inline-flex min-h-[40px] cursor-pointer items-center gap-2 px-4 py-2 text-[12.5px] font-semibold disabled:opacity-60 sm:ms-0 sm:px-5 sm:py-2.5 sm:text-[13px]"
            >
              <Download className="h-4 w-4 text-[#bfd58f]" />
              <span>{compiling ? st.compilingBtn : st.downloadPdfBtn}</span>
            </button>
          </div>
        </div>

        {/* Sticky compact switcher on mobile & tablet */}
        <div className="no-print sticky top-16 z-20 mb-4 space-y-2 rounded-2xl border border-[#dad6c9] bg-[#efede8]/95 p-2.5 shadow-sm backdrop-blur-md lg:hidden">
          <div className="flex items-center gap-2">
            <select
              value={selectedLead.id}
              onChange={(e) => setSelectedLeadId(e.target.value)}
              aria-label={st.leadsTitle}
              className="min-h-[36px] flex-1 truncate rounded-xl border border-[#dad6c9] bg-white px-2.5 py-1.5 text-[12px] font-semibold text-[#0d0d10] outline-none"
            >
              {leads.map((lead) => (
                <option key={lead.id} value={lead.id}>
                  {lead.company} ({lead.city || lead.sourcePortal})
                </option>
              ))}
            </select>
            <span
              className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-extrabold ${
                qualityReport.totalScore >= 85 ? "bg-[#bfd58f] text-[#22320e]" : "bg-amber-200 text-amber-950"
              }`}
              dir="ltr"
            >
              {qualityReport.totalScore}/100
            </span>
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-0.5">
            {TAB_ORDER.map((tabId) => (
              <button
                key={tabId}
                type="button"
                onClick={() => setActiveTab(tabId)}
                className={`min-h-[34px] shrink-0 cursor-pointer rounded-xl px-3 py-1 text-[11.5px] font-semibold transition ${
                  activeTab === tabId
                    ? "bg-[#0d0d10] text-[#fafaf7]"
                    : "bg-white text-[#2a2a2d] hover:bg-[#e5e2da]"
                }`}
              >
                {st.tabs[tabId]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[300px_minmax(0,1fr)_320px]">
          {/* LEFT CONTROLS */}
          <aside className="no-print space-y-5">
            {/* AutoAzubi Importer */}
            <div className="tactile-card p-5">
              <div className="mb-2.5 flex items-center justify-between">
                <span className={`text-[11px] font-bold text-[#8a8780] ${isRtl ? "" : "uppercase tracking-[0.16em]"}`}>
                  {st.leadsTitle} ({leads.length})
                </span>
                <label className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#bfd58f]/70 px-2.5 py-1 text-[10.5px] font-bold text-[#0d0d10] hover:bg-[#bfd58f]" dir="ltr">
                  <FileSpreadsheet className="h-3 w-3" />
                  <span>{importing ? st.importingLabel : st.importLabel}</span>
                  <input
                    type="file"
                    accept=".xlsx,.xls,.csv,.json"
                    onChange={(e) => handleImportLeads(e.target.files)}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="relative mb-2.5">
                <Search className="pointer-events-none absolute top-1/2 start-3 h-3.5 w-3.5 -translate-y-1/2 text-[#8a8780]" />
                <input
                  type="text"
                  value={leadFilter}
                  onChange={(e) => setLeadFilter(e.target.value)}
                  placeholder={st.filterLeadsPlaceholder}
                  aria-label={st.filterLeadsPlaceholder}
                  className="w-full rounded-xl border border-[#dad6c9] bg-[#f7f5f0] py-1.5 pe-3 ps-8 text-[12px] text-[#0d0d10] outline-none transition focus:border-[#0d0d10] focus:bg-white"
                />
              </div>

              <div className="max-h-60 space-y-2 overflow-y-auto pe-1">
                {filteredLeads.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[#dad6c9] p-3 text-center text-[11.5px] text-[#8a8780]">
                    {st.noLeadsMatch}
                  </div>
                ) : (
                  filteredLeads.map((lead) => {
                    const active = lead.id === selectedLead.id;
                    return (
                      <button
                        key={lead.id}
                        type="button"
                        onClick={() => setSelectedLeadId(lead.id)}
                        className={`w-full cursor-pointer rounded-2xl border p-3 text-start transition ${active
                          ? "border-[#0d0d10] bg-[#0d0d10] text-white"
                          : "border-[#dad6c9] bg-[#f7f5f0] text-[#0d0d10] hover:border-[#8a8780]"
                          }`}
                      >
                        <div className="truncate text-[13px] font-bold" dir="ltr">{lead.company}</div>
                        <div className={`mt-0.5 truncate text-[11px] ${active ? "text-white/75" : "text-[#5c5a54]"}`} dir="ltr">
                          {[lead.plz, lead.city].filter(Boolean).join(" ")} · {lead.sourcePortal}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Packet Pages + Include toggles */}
            <div className="tactile-card p-5">
              <div className={`mb-3 text-[11px] font-bold text-[#8a8780] ${isRtl ? "" : "uppercase tracking-[0.16em]"}`}>
                {st.pagesTitle}
              </div>
              <div className="space-y-2">
                {TAB_ORDER.map((tabId) => {
                  const tabLabel = st.tabs[tabId];
                  return (
                    <div key={tabId} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        aria-label={tabLabel}
                        checked={sections[tabId]}
                        onChange={(e) =>
                          setSections((s) => ({ ...s, [tabId]: e.target.checked }))
                        }
                        className="cursor-pointer accent-[#0d0d10]"
                      />
                      <button
                        type="button"
                        onClick={() => setActiveTab(tabId)}
                        className={`flex-1 cursor-pointer rounded-xl px-3 py-2 text-start text-[13px] font-semibold transition ${activeTab === tabId
                          ? "bg-[#bfd58f] text-[#0d0d10]"
                          : "bg-transparent text-[#2a2a2d] hover:bg-[#efede8]"
                          }`}
                      >
                        {tabLabel}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* AI / Grounded Writer Control */}
            <div className="tactile-card p-5">
              <div className="mb-2 flex items-center justify-between gap-2">
                <div className={`flex items-center gap-1.5 text-[11px] font-bold text-[#5c7838] ${isRtl ? "" : "uppercase tracking-[0.16em]"}`}>
                  <Wand2 className="h-3.5 w-3.5" />
                  <span>{st.writerTitle}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingLetter((v) => !v);
                    setActiveTab("anschreibe");
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#dad6c9] bg-[#f7f5f0] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#0d0d10] hover:border-[#0d0d10]"
                >
                  <PencilLine className="h-3 w-3" />
                  <span>{editingLetter ? st.previewOnlyBtn : st.editLetterBtn}</span>
                </button>
              </div>
              <textarea
                rows={2}
                placeholder={st.focusPlaceholder}
                value={customFocus}
                onChange={(e) => setCustomFocus(e.target.value)}
                className="w-full rounded-xl border border-[#dad6c9] bg-[#f7f5f0] p-2.5 text-[12px] text-[#0d0d10] outline-none focus:border-[#0d0d10]"
              />
              <button
                type="button"
                onClick={handleGenerateDraft}
                disabled={generating}
                className="obsidian-pill mt-3 flex w-full cursor-pointer items-center justify-center gap-2 py-2.5 text-[12.5px] font-semibold disabled:opacity-60"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#bfd58f]" />
                <span>{generating ? st.generatingBtn : st.generateBtn}</span>
              </button>

              {editingLetter && (
                <div className="mt-4 space-y-2.5 border-t border-[#dad6c9] pt-3" dir="ltr">
                  <input
                    type="text"
                    value={activeDraft.subject}
                    onChange={(e) => updateActiveDraft({ subject: e.target.value })}
                    aria-label="Subject"
                    className="w-full rounded-lg border border-[#dad6c9] bg-[#f7f5f0] px-2.5 py-1.5 text-[11.5px] font-semibold text-[#0d0d10]"
                  />
                  <input
                    type="text"
                    value={activeDraft.salutation}
                    onChange={(e) => updateActiveDraft({ salutation: e.target.value })}
                    aria-label="Salutation"
                    className="w-full rounded-lg border border-[#dad6c9] bg-[#f7f5f0] px-2.5 py-1.5 text-[11.5px] text-[#0d0d10]"
                  />
                  <textarea
                    rows={6}
                    value={activeDraft.paragraphs.join("\n\n")}
                    onChange={(e) =>
                      updateActiveDraft({
                        paragraphs: e.target.value
                          .split(/\n{2,}/)
                          .map((p) => p.trim())
                          .filter(Boolean),
                      })
                    }
                    aria-label="Letter paragraphs"
                    className="w-full rounded-lg border border-[#dad6c9] bg-[#f7f5f0] p-2.5 text-[11.5px] leading-relaxed text-[#0d0d10]"
                  />
                  <input
                    type="text"
                    value={activeDraft.closing}
                    onChange={(e) => updateActiveDraft({ closing: e.target.value })}
                    aria-label="Closing"
                    className="w-full rounded-lg border border-[#dad6c9] bg-[#f7f5f0] px-2.5 py-1.5 text-[11.5px] text-[#0d0d10]"
                  />
                </div>
              )}
            </div>
          </aside>

          {/* CENTER LIVE A4 PAPER */}
          <section className="order-first mx-auto w-full max-w-[720px] lg:order-none">
            <div className="no-print mb-2.5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#dad6c9] bg-white/85 px-3.5 py-2 text-[11.5px] shadow-xs">
              <span className="font-semibold text-[#5c5a54]" dir="ltr">
                {st.docStageLabel}
              </span>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-[#f7f5f0] px-2.5 py-0.5 font-semibold text-[#0d0d10]" dir="ltr">
                  {qualityReport.wordCount} {st.wordsSuffix}
                </span>
                {activeTab === "anschreibe" && (
                  <button
                    type="button"
                    onClick={handleCopyLetter}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#dad6c9] bg-white px-2.5 py-0.5 font-semibold text-[#0d0d10] transition hover:border-[#0d0d10]"
                  >
                    <Copy className="h-3 w-3 text-[#5c7838]" />
                    <span>{st.copyLetterBtn}</span>
                  </button>
                )}
              </div>
            </div>
            <Din5008PreviewSheet
              activeTab={activeTab}
              lead={selectedLead}
              profile={effectiveProfile}
              documents={documents}
              customDraft={activeDraft}
              showRawMistakes={showRawMistakes}
            />
          </section>

          {/* RIGHT QUALITY & MERGE INSPECTOR (Calm 2-Tab View) */}
          <aside className="no-print space-y-4">
            <div className="grid grid-cols-2 rounded-full border border-[#dad6c9] bg-white/85 p-1 shadow-xs">
              <button
                type="button"
                onClick={() => setInspectorTab("quality")}
                className={`min-h-[36px] cursor-pointer rounded-full px-3 py-1.5 text-[12px] font-semibold transition ${
                  inspectorTab === "quality"
                    ? "bg-[#0d0d10] text-[#fafaf7]"
                    : "text-[#5c5a54] hover:text-[#0d0d10]"
                }`}
              >
                {st.inspectorQualityTab} ({qualityReport.totalScore})
              </button>
              <button
                type="button"
                onClick={() => setInspectorTab("details")}
                className={`min-h-[36px] cursor-pointer rounded-full px-3 py-1.5 text-[12px] font-semibold transition ${
                  inspectorTab === "details"
                    ? "bg-[#0d0d10] text-[#fafaf7]"
                    : "text-[#5c5a54] hover:text-[#0d0d10]"
                }`}
              >
                {st.inspectorDetailsTab}
              </button>
            </div>

            {inspectorTab === "quality" ? (
              <>
                <div className="tactile-card p-5">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className={`text-[12px] font-bold text-[#0d0d10] ${isRtl ? "" : "uppercase tracking-[0.14em]"}`}>
                      {st.qualityScoreTitle}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                        qualityReport.totalScore >= 85
                          ? "bg-[#bfd58f] text-[#22320e]"
                          : qualityReport.totalScore >= 70
                          ? "bg-amber-200 text-amber-950"
                          : "bg-red-200 text-red-900"
                      }`}
                      dir="ltr"
                    >
                      {qualityReport.totalScore}/100 · {qualityReport.wordCount} {st.wordsSuffix}
                    </span>
                  </div>
                  <ul className="space-y-2 text-[11.5px]">
                    {qualityReport.checks.map((chk) => {
                      const lbl = lang === "ar" ? chk.labelAr : lang === "de" ? chk.labelDe : chk.labelEn;
                      return (
                        <li key={chk.id} className="rounded-xl bg-[#f7f5f0] p-2">
                          <div className="flex items-center justify-between gap-2 font-semibold text-[#0d0d10]">
                            <span className="inline-flex items-center gap-1.5">
                              {chk.passed ? (
                                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#5c7838]" />
                              ) : (
                                <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                              )}
                              <span>{lbl}</span>
                            </span>
                            <span className="text-[10.5px] text-[#5c5a54]" dir="ltr">
                              {chk.score}/{chk.maxScore}
                            </span>
                          </div>
                          {!chk.passed && (
                            <div className="mt-1 text-[10.5px] text-amber-900" dir="ltr">
                              {chk.hint}
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>

                {activeDraft.verifiedFactsUsed.length > 0 && (
                  <div className="tactile-card p-5">
                    <div className={`mb-2.5 text-[11px] font-bold text-[#8a8780] ${isRtl ? "" : "uppercase tracking-[0.15em]"}`}>
                      {st.factsUsedTitle} ({activeDraft.provider})
                    </div>
                    <ul className="space-y-1.5 text-[11.5px] text-[#2a2a2d]" dir="ltr">
                      {activeDraft.verifiedFactsUsed.map((fact) => (
                        <li key={fact} className="rounded-lg bg-[#f7f5f0] px-2.5 py-1.5">
                          {fact}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="tactile-card p-5">
                  <div className={`mb-3 flex items-center gap-2 text-[12px] font-bold text-[#5c7838] ${isRtl ? "" : "uppercase tracking-[0.15em]"}`}>
                    <Sparkles className="h-4 w-4" />
                    <span>{st.bundleStatusTitle}</span>
                  </div>
                  <ul className="space-y-2.5 text-[12.5px] text-[#2a2a2d]">
                    {[
                      st.statusChecks.din,
                      `${st.statusChecks.salutation}: ${activeDraft.salutation}`,
                      `${st.statusChecks.certs}: ${activeCertCount}`,
                      bundleReport
                        ? `${bundleReport.pages} PDF · ${bundleReport.sizeKb} KB (${bundleReport.underLimit ? "< 4.5 MB OK" : "XL"})`
                        : st.statusChecks.budgetHint,
                    ].map((check) => (
                      <li key={check} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#5c7838]" />
                        <span>{check}</span>
                      </li>
                    ))}
                  </ul>

                  {bundleReport && bundleReport.breakdown.length > 0 && (
                    <div className="mt-3 border-t border-[#dad6c9] pt-2.5">
                      <div className="mb-1.5 text-[10.5px] font-bold text-[#8a8780]">{st.attachmentBreakdown}</div>
                      <div className="space-y-1 text-[11px] text-[#2a2a2d]" dir="ltr">
                        {bundleReport.breakdown.map((b) => (
                          <div key={b.name} className="flex justify-between gap-2">
                            <span className="truncate">{b.name}</span>
                            <span className="shrink-0 font-semibold">
                              {(b.sizeBytes / 1024).toFixed(0)} KB ({b.pageCount}p)
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="tactile-card p-5">
                  <div className={`mb-3 flex items-center gap-2 text-[12px] font-bold text-[#8a8780] ${isRtl ? "" : "uppercase tracking-[0.15em]"}`}>
                    {showRawMistakes ? (
                      <ShieldAlert className="h-4 w-4 text-amber-600" />
                    ) : (
                      <FileCheck2 className="h-4 w-4 text-[#5c7838]" />
                    )}
                    <span>{st.auditHighlightsTitle}</span>
                  </div>
                  <div className="space-y-2.5">
                    {LANDING_GENERIC_AUDIT_FIXES.slice(0, 4).map((item) => (
                      <div key={item.id} className="rounded-xl border border-[#dad6c9] bg-[#f7f5f0] p-3 text-[11.5px]" dir="ltr">
                        <div className="font-bold text-[#0d0d10]">{item.page}</div>
                        <div className="mt-1 text-[#5c5a54]">
                          {showRawMistakes ? item.before : item.after}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </aside>
        </div>
      </main>
      <FloatingToast message={toast} />
      <MobileWorkspaceNav activePath="/studio" />
    </>
  );
}
