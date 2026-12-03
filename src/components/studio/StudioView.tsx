"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Download,
  FileCheck2,
  FileSpreadsheet,
  FolderUp,
  Printer,
  ShieldAlert,
  Sparkles,
  Wand2,
} from "lucide-react";
import { Navbar } from "@/components/landing/Navbar";
import { Din5008PreviewSheet } from "@/components/studio/Din5008PreviewSheet";
import {
  AUDIT_FIXES,
  buildTailoredLetter,
  PacketTabId,
  SAMPLE_CANDIDATE,
  SAMPLE_LEADS,
} from "@/lib/sample-portfolio";
import { ApplicationDraft, CandidateProfile, TargetLead, VaultDocument } from "@/lib/schemas";

const TABS: { id: PacketTabId; label: string }[] = [
  { id: "deckblatt", label: "1. Deckblatt" },
  { id: "anschreibe", label: "2. Motivationsschreiben" },
  { id: "lebenslauf", label: "3. Lebenslauf" },
  { id: "arbeitsproben", label: "4. Arbeitsproben" },
];

export function StudioView({ initialTab = "anschreibe" }: { initialTab?: PacketTabId }) {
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
  const [draftsByLead, setDraftsByLead] = useState<Record<string, ApplicationDraft>>({});
  const [generating, setGenerating] = useState(false);
  const [compiling, setCompiling] = useState(false);
  const [importing, setImporting] = useState(false);
  const [bundleReport, setBundleReport] = useState<{
    pages: number;
    sizeKb: number;
    underLimit: boolean;
  } | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    fetch("/api/vault")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        if (data.profile) setProfile(data.profile);
        if (Array.isArray(data.documents)) setDocuments(data.documents);
        if (Array.isArray(data.leads) && data.leads.length > 0) {
          setLeads(data.leads);
          setSelectedLeadId(data.leads[0].id);
        }
      })
      .catch(() => {});
  }, []);

  const selectedLead = leads.find((l) => l.id === selectedLeadId) || leads[0];
  const fallbackDraft = buildTailoredLetter({
    ...selectedLead,
    website: selectedLead.website || "",
    sourcePortal: selectedLead.sourcePortal || "AutoAzubi",
  });
  const activeDraft = draftsByLead[selectedLead.id] || {
    ...fallbackDraft,
    verifiedFactsUsed: [],
    grammarFixesApplied: [],
    hallucinationWarnings: [],
    provider: "grounded-local" as const,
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
        notify(`Importfehler: ${data.error}`);
      } else {
        setLeads(data.leads);
        setSelectedLeadId(data.leads[0].id);
        notify(`${data.count} AutoAzubi-Leads erfolgreich importiert!`);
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
        notify(`Entwurf generiert (${data.provider})`);
      } else {
        notify(`Fehler: ${data.error}`);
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
        notify(`PDF-Fehler: ${err.error || res.statusText}`);
        return;
      }

      const pages = Number(res.headers.get("X-BewerbFlow-Pages") || "0");
      const sizeBytes = Number(res.headers.get("X-BewerbFlow-Size-Bytes") || "0");
      const underLimit = res.headers.get("X-BewerbFlow-Under-Limit") !== "false";
      setBundleReport({ pages, sizeKb: Math.round(sizeBytes / 1024), underLimit });

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Bewerbung_${selectedLead.company.replace(/[^a-zA-Z0-9_-]+/g, "_")}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      notify(`PDF-Paket erstellt (${pages} Seiten · ${(sizeBytes / 1024).toFixed(0)} KB)`);
    } finally {
      setCompiling(false);
    }
  };

  const activeName = profile?.fullName || SAMPLE_CANDIDATE.fullName;
  const activeCertCount = documents.filter(
    (d) => d.kind !== "portrait" && d.kind !== "work_photo" && d.includeInBundle
  ).length;

  return (
    <>
      <Navbar activePath="/studio" />

      <main className="relative z-10 mx-auto max-w-[1440px] px-4 pt-24 pb-20 md:px-8 md:pt-28">
        {/* Top studio bar */}
        <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#dad6c9] pb-5">
          <div>
            <div className="eyebrow mb-1.5">DIN 5008 Workspace · Phase 2 Live Pipeline</div>
            <h1 className="text-[26px] font-extrabold tracking-[-0.03em] text-[#0d0d10] md:text-[32px]">
              {activeName} · Bewerbungsmappe
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {toast && (
              <span className="rounded-full bg-[#bfd58f] px-3.5 py-1.5 text-[12px] font-semibold text-[#0d0d10]">
                {toast}
              </span>
            )}

            <Link
              href="/vault"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#dad6c9] bg-white px-4 py-2 text-[12.5px] font-semibold text-[#0d0d10] no-underline hover:border-[#0d0d10]"
            >
              <FolderUp className="h-3.5 w-3.5 text-[#5c7838]" />
              <span>Vault ({documents.length})</span>
            </Link>

            <button
              type="button"
              onClick={() => setShowRawMistakes((v) => !v)}
              className={`cursor-pointer rounded-full border px-4 py-2 text-[12.5px] font-semibold transition ${
                showRawMistakes
                  ? "border-amber-400 bg-amber-100 text-amber-950"
                  : "border-[#dad6c9] bg-white text-[#2a2a2d] hover:border-[#0d0d10]"
              }`}
            >
              {showRawMistakes ? "Showing Raw Flaws" : "Compare Audit"}
            </button>

            <button
              type="button"
              onClick={() => typeof window !== "undefined" && window.print()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#dad6c9] bg-white px-4 py-2 text-[12.5px] font-semibold text-[#0d0d10] hover:border-[#0d0d10]"
            >
              <Printer className="h-3.5 w-3.5" /> Print
            </button>

            <button
              type="button"
              onClick={handleCompilePdf}
              disabled={compiling}
              className="obsidian-pill inline-flex cursor-pointer items-center gap-2 px-5 py-2.5 text-[13px] font-semibold disabled:opacity-60"
            >
              <Download className="h-4 w-4 text-[#bfd58f]" />
              <span>{compiling ? "Kompiliert..." : "Download PDF Bundle"}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[310px_1fr_320px]">
          {/* LEFT CONTROLS */}
          <aside className="no-print space-y-5">
            {/* AutoAzubi Importer */}
            <div className="tactile-card p-5">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#8a8780]">
                  Target Leads ({leads.length})
                </span>
                <label className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#bfd58f]/70 px-2.5 py-1 text-[10.5px] font-bold text-[#0d0d10] hover:bg-[#bfd58f]">
                  <FileSpreadsheet className="h-3 w-3" />
                  <span>{importing ? "Lädt..." : "+ .xlsx"}</span>
                  <input
                    type="file"
                    accept=".xlsx,.xls,.csv,.json"
                    onChange={(e) => handleImportLeads(e.target.files)}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
                {leads.map((lead) => {
                  const active = lead.id === selectedLead.id;
                  return (
                    <button
                      key={lead.id}
                      type="button"
                      onClick={() => setSelectedLeadId(lead.id)}
                      className={`w-full cursor-pointer rounded-2xl border p-3 text-left transition ${
                        active
                          ? "border-[#0d0d10] bg-[#0d0d10] text-white"
                          : "border-[#dad6c9] bg-[#f7f5f0] text-[#0d0d10] hover:border-[#8a8780]"
                      }`}
                    >
                      <div className="truncate text-[13px] font-bold">{lead.company}</div>
                      <div className={`mt-0.5 truncate text-[11px] ${active ? "text-white/75" : "text-[#5c5a54]"}`}>
                        {[lead.plz, lead.city].filter(Boolean).join(" ")} · {lead.sourcePortal}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Packet Pages + Include toggles */}
            <div className="tactile-card p-5">
              <div className="mb-3 text-[11px] font-bold uppercase tracking-[0.16em] text-[#8a8780]">
                Paket-Seiten &amp; Vorschau
              </div>
              <div className="space-y-2">
                {TABS.map((tab) => (
                  <div key={tab.id} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      aria-label={`Include ${tab.label}`}
                      checked={sections[tab.id]}
                      onChange={(e) =>
                        setSections((s) => ({ ...s, [tab.id]: e.target.checked }))
                      }
                      className="cursor-pointer accent-[#0d0d10]"
                    />
                    <button
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex-1 cursor-pointer rounded-xl px-3 py-2 text-left text-[13px] font-semibold transition ${
                        activeTab === tab.id
                          ? "bg-[#bfd58f] text-[#0d0d10]"
                          : "bg-transparent text-[#2a2a2d] hover:bg-[#efede8]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* AI / Grounded Writer Control */}
            <div className="tactile-card p-5">
              <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#5c7838]">
                <Wand2 className="h-3.5 w-3.5" />
                <span>Grounded Writer</span>
              </div>
              <textarea
                rows={2}
                placeholder="Fokus-Hinweis (z.B. Wärmepumpen, Teamarbeit, sofortige Lernbereitschaft)"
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
                <span>{generating ? "Formuliert..." : "Anschreiben neu generieren"}</span>
              </button>
            </div>
          </aside>

          {/* CENTER LIVE A4 PAPER */}
          <section className="mx-auto w-full max-w-[720px]">
            <Din5008PreviewSheet
              activeTab={activeTab}
              lead={selectedLead}
              profile={profile}
              documents={documents}
              customDraft={activeDraft}
              showRawMistakes={showRawMistakes}
            />
          </section>

          {/* RIGHT QUALITY & MERGE STATUS */}
          <aside className="no-print space-y-5">
            <div className="tactile-card p-5">
              <div className="mb-3 flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.15em] text-[#5c7838]">
                <Sparkles className="h-4 w-4" />
                <span>Bundle Status</span>
              </div>
              <ul className="space-y-2.5 text-[12.5px] text-[#2a2a2d]">
                {[
                  "DIN 5008 Anschreiben (1 Seite)",
                  `Anrede: ${activeDraft.salutation}`,
                  `Anlagen-PDFs im Tresor: ${activeCertCount} aktiv`,
                  bundleReport
                    ? `Letzter Build: ${bundleReport.pages} Seiten · ${bundleReport.sizeKb} KB (${
                        bundleReport.underLimit ? "< 4,5 MB OK" : "Groß"
                      })`
                    : "Kompression aktiv (< 4,5 MB Zielbudget)",
                ].map((check) => (
                  <li key={check} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#5c7838]" />
                    <span>{check}</span>
                  </li>
                ))}
              </ul>
            </div>

            {activeDraft.verifiedFactsUsed.length > 0 && (
              <div className="tactile-card p-5">
                <div className="mb-2.5 text-[11px] font-bold uppercase tracking-[0.15em] text-[#8a8780]">
                  Verwendete Fakten ({activeDraft.provider})
                </div>
                <ul className="space-y-1.5 text-[11.5px] text-[#2a2a2d]">
                  {activeDraft.verifiedFactsUsed.map((fact) => (
                    <li key={fact} className="rounded-lg bg-[#f7f5f0] px-2.5 py-1.5">
                      {fact}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="tactile-card p-5">
              <div className="mb-3 flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.15em] text-[#8a8780]">
                {showRawMistakes ? (
                  <ShieldAlert className="h-4 w-4 text-amber-600" />
                ) : (
                  <FileCheck2 className="h-4 w-4 text-[#5c7838]" />
                )}
                <span>Audit Highlights</span>
              </div>
              <div className="space-y-2.5">
                {AUDIT_FIXES.slice(0, 4).map((item) => (
                  <div key={item.id} className="rounded-xl border border-[#dad6c9] bg-[#f7f5f0] p-3 text-[11.5px]">
                    <div className="font-bold text-[#0d0d10]">{item.page}</div>
                    <div className="mt-1 text-[#5c5a54]">
                      {showRawMistakes ? item.before : item.after}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </main>
    </>
  );
}
