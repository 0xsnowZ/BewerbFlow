"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  CalendarClock,
  Download,
  Mail,
  Pause,
  Play,
  Search,
  Send,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { Navbar } from "@/components/landing/Navbar";
import { FloatingToast } from "@/components/ui/FloatingToast";
import { MobileWorkspaceNav } from "@/components/ui/MobileWorkspaceNav";
import { WorkspaceSteps } from "@/components/ui/WorkspaceSteps";
import { useLanguage } from "@/components/ui/LanguageProvider";
import { needsFollowUpReminder } from "@/lib/outreach/drip";
import {
  ApplicationRecord,
  ApplicationStatus,
  DripConfig,
  TargetLead,
} from "@/lib/schemas";

const KANBAN_COLUMN_DEFS: {
  id: "draft" | "queued" | "sent" | "interview" | "offer";
  badgeClass: string;
}[] = [
    { id: "draft", badgeClass: "bg-[#e5e2da] text-[#2a2a2d]" },
    { id: "queued", badgeClass: "bg-[#ffd66b]/55 text-[#4d3300]" },
    { id: "sent", badgeClass: "bg-[#bfd58f]/70 text-[#22320e]" },
    { id: "interview", badgeClass: "bg-[#b5e3f2] text-[#0c3f57]" },
    { id: "offer", badgeClass: "bg-[#0d0d10] text-[#bfd58f]" },
  ];

export function TrackerView() {
  const router = useRouter();
  const { lang, t } = useLanguage();
  const tt = t.tracker;
  const [applications, setApplications] = useState<ApplicationRecord[]>([]);
  const [leads, setLeads] = useState<TargetLead[]>([]);
  const [dripConfig, setDripConfig] = useState<DripConfig>({
    minGapMinutes: 3,
    maxGapMinutes: 8,
    dailyCap: 25,
    businessHoursOnly: true,
    paused: false,
  });
  const [smtpConfigured, setSmtpConfigured] = useState(false);

  const [selectedLeadIds, setSelectedLeadIds] = useState<string[]>([]);
  const [batchFocus, setBatchFocus] = useState("");
  const [generatingBatch, setGeneratingBatch] = useState(false);
  const [scheduling, setScheduling] = useState(false);
  const [sending, setSending] = useState(false);
  const [reviewApp, setReviewApp] = useState<ApplicationRecord | null>(null);
  const [mobileStage, setMobileStage] = useState<"draft" | "queued" | "sent" | "interview" | "offer">("draft");
  const [searchQuery, setSearchQuery] = useState("");
  const [loadingPipeline, setLoadingPipeline] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3600);
  };

  useEffect(() => {
    let active = true;
    fetch("/api/applications")
      .then((res) => {
        if (res.status === 401) {
          router.replace("/login?from=/tracker");
          return null;
        }
        return res.ok ? res.json() : null;
      })
      .then((data) => {
        if (!active || !data) return;
        setApplications(data.applications || []);
        setLeads(data.leads || []);
        setSelectedLeadIds((data.leads || []).map((l: TargetLead) => l.id));
        if (data.dripConfig) setDripConfig(data.dripConfig);
        setSmtpConfigured(Boolean(data.smtpConfigured));
      })
      .catch(() => { })
      .finally(() => {
        if (active) setLoadingPipeline(false);
      });
    return () => {
      active = false;
    };
  }, [router]);

  const handleGenerateBatch = async () => {
    if (selectedLeadIds.length === 0) {
      notify(tt.msgSelectLead);
      return;
    }
    setGeneratingBatch(true);
    try {
      const res = await fetch("/api/applications/batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadIds: selectedLeadIds,
          customFocus: batchFocus,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setApplications(data.applications || []);
        notify(`${data.count} ${tt.msgBatchBuilt}`);
      } else {
        notify(`${tt.errGeneric}: ${data.error}`);
      }
    } finally {
      setGeneratingBatch(false);
    }
  };

  const handleScheduleAllDrafts = async () => {
    const draftIds = applications
      .filter((a) => a.status === "draft" || a.status === "approved")
      .map((a) => a.id);
    if (draftIds.length === 0) {
      notify(tt.msgNoDrafts);
      return;
    }
    setScheduling(true);
    try {
      const res = await fetch("/api/outreach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "schedule",
          applicationIds: draftIds,
          dripConfig,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setApplications(data.applications || []);
        setDripConfig(data.dripConfig);
        notify(`${data.scheduledCount} ${tt.msgScheduled} (${dripConfig.minGapMinutes}-${dripConfig.maxGapMinutes}m)`);
      } else {
        notify(`${tt.errGeneric}: ${data.error}`);
      }
    } finally {
      setScheduling(false);
    }
  };

  const handleSendNext = async (specificId?: string) => {
    setSending(true);
    try {
      const res = await fetch("/api/outreach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "sendNow",
          ...(specificId ? { applicationId: specificId } : {}),
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setApplications(data.applications || []);
        if (reviewApp && reviewApp.id === data.dispatchedId) {
          setReviewApp(null);
        }
        notify(`${tt.msgDispatched} (${data.deliveryMode}, ${(data.mimeSizeBytes / 1024).toFixed(0)} KB)`);
      } else {
        notify(data.error || tt.msgNoQueued);
      }
    } finally {
      setSending(false);
    }
  };

  const handleTogglePause = async () => {
    const nextPaused = !dripConfig.paused;
    const res = await fetch("/api/outreach", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "togglePause", paused: nextPaused }),
    });
    const data = await res.json();
    if (res.ok) {
      setDripConfig(data.dripConfig);
      notify(nextPaused ? tt.msgPaused : tt.msgResumed);
    }
  };

  const handleStatusChange = async (id: string, status: ApplicationStatus) => {
    const res = await fetch(`/api/applications/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (res.ok) {
      setApplications((prev) => prev.map((a) => (a.id === id ? data.application : a)));
    }
  };

  const handleSaveReviewEmail = async () => {
    if (!reviewApp) return;
    const res = await fetch(`/api/applications/${reviewApp.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        emailSubject: reviewApp.emailSubject,
        emailBody: reviewApp.emailBody,
        notes: reviewApp.notes,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setApplications((prev) => prev.map((a) => (a.id === reviewApp.id ? data.application : a)));
      setReviewApp(null);
      notify(tt.msgSavedEmail);
    }
  };

  const handleDeleteApp = async (id: string) => {
    await fetch(`/api/applications/${id}`, { method: "DELETE" });
    setApplications((prev) => prev.filter((a) => a.id !== id));
    notify(tt.msgDeleted);
  };

  const queuedCount = applications.filter((a) => a.status === "queued").length;
  const sentCount = applications.filter((a) => a.status === "sent").length;
  const outcomeCount = applications.filter((a) => a.status === "interview" || a.status === "offer").length;
  const visibleApps = applications.filter((a) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return `${a.company} ${a.city || ""} ${a.sourcePortal}`.toLowerCase().includes(q);
  });

  return (
    <>
      <Navbar activePath="/tracker" />

      <main className="pb-mobile-dock relative z-10 mx-auto max-w-[1440px] px-4 pt-20 pb-20 sm:pt-24 md:px-8 md:pt-28">
        <WorkspaceSteps currentStep="tracker" />

        <header className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[#dad6c9] pb-5">
          <div>
            <div className="eyebrow mb-1.5">{tt.eyebrow}</div>
            <h1 className="text-[24px] font-extrabold tracking-[-0.03em] text-[#0d0d10] sm:text-[28px] md:text-[36px]">
              {tt.title}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`rounded-full px-3.5 py-1.5 text-[11.5px] font-bold ${smtpConfigured ? "bg-[#bfd58f] text-[#0d0d10]" : "bg-[#e5e2da] text-[#2a2a2d]"
                }`}
            >
              {smtpConfigured ? tt.smtpActive : tt.mimeMode}
            </span>
          </div>
        </header>

        {/* Pipeline Telemetry KPI Strip */}
        <section className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-[#dad6c9] bg-white/90 px-4 py-3 shadow-xs">
            <div className="text-[11px] font-semibold text-[#5c5a54]">{tt.kpiTotal}</div>
            <div className="mt-1 text-[22px] font-extrabold tracking-[-0.03em] text-[#0d0d10]" dir="ltr">
              {applications.length}
            </div>
          </div>
          <div className="rounded-2xl border border-[#dad6c9] bg-white/90 px-4 py-3 shadow-xs">
            <div className="text-[11px] font-semibold text-[#5c5a54]">{tt.kpiQueued}</div>
            <div className="mt-1 text-[22px] font-extrabold tracking-[-0.03em] text-[#8a5d00]" dir="ltr">
              {queuedCount}
            </div>
          </div>
          <div className="rounded-2xl border border-[#dad6c9] bg-white/90 px-4 py-3 shadow-xs">
            <div className="text-[11px] font-semibold text-[#5c5a54]">{tt.kpiSent}</div>
            <div className="mt-1 text-[22px] font-extrabold tracking-[-0.03em] text-[#5c7838]" dir="ltr">
              {sentCount}
            </div>
          </div>
          <div className="rounded-2xl border border-[#dad6c9] bg-white/90 px-4 py-3 shadow-xs">
            <div className="text-[11px] font-semibold text-[#5c5a54]">{tt.kpiOutcomes}</div>
            <div className="mt-1 text-[22px] font-extrabold tracking-[-0.03em] text-[#0d0d10]" dir="ltr">
              {outcomeCount}
            </div>
          </div>
        </section>

        {/* TOP BAR: BATCH GENERATOR + DRIP SCHEDULER */}
        <section className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Batch Tailoring Box */}
          <div className="tactile-card p-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[18px] font-bold text-[#0d0d10]">
                {tt.batchTitle} ({selectedLeadIds.length}/{leads.length} {tt.leadsSuffix})
              </h2>
              <button
                type="button"
                onClick={() =>
                  setSelectedLeadIds(
                    selectedLeadIds.length === leads.length ? [] : leads.map((l) => l.id)
                  )
                }
                className="cursor-pointer text-[11.5px] font-semibold text-[#5c7838] underline"
              >
                {selectedLeadIds.length === leads.length ? tt.selectNone : tt.selectAll}
              </button>
            </div>

            <div className="flex max-h-36 flex-wrap gap-2 overflow-y-auto py-1">
              {leads.map((lead) => {
                const checked = selectedLeadIds.includes(lead.id);
                return (
                  <button
                    key={lead.id}
                    type="button"
                    onClick={() =>
                      setSelectedLeadIds((prev) =>
                        checked ? prev.filter((x) => x !== lead.id) : [...prev, lead.id]
                      )
                    }
                    dir="ltr"
                    className={`cursor-pointer rounded-full border px-3 py-1.5 text-[12px] font-medium transition ${checked
                      ? "border-[#0d0d10] bg-[#0d0d10] text-white"
                      : "border-[#dad6c9] bg-[#f7f5f0] text-[#2a2a2d]"
                      }`}
                  >
                    {lead.company.split(" ").slice(0, 2).join(" ")} ({lead.city})
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex flex-wrap gap-3">
              <input
                type="text"
                placeholder={tt.batchFocusPlaceholder}
                value={batchFocus}
                onChange={(e) => setBatchFocus(e.target.value)}
                className="flex-1 rounded-full border border-[#dad6c9] bg-[#f7f5f0] px-4 py-2 text-[12.5px] text-[#0d0d10] outline-none focus:border-[#0d0d10]"
              />
              <button
                type="button"
                onClick={handleGenerateBatch}
                disabled={generatingBatch || selectedLeadIds.length === 0}
                className="obsidian-pill inline-flex cursor-pointer items-center gap-2 px-5 py-2.5 text-[13px] font-semibold disabled:opacity-50"
              >
                <Sparkles className="h-4 w-4 text-[#bfd58f]" />
                <span>{generatingBatch ? tt.batchGeneratingBtn : tt.batchGenerateBtn}</span>
              </button>
            </div>
          </div>

          {/* Safe Drip Scheduler Box */}
          <div className="tactile-card p-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[18px] font-bold text-[#0d0d10]">
                {tt.dripTitle}
              </h2>
              <span className="rounded-full bg-[#bfd58f]/60 px-3 py-1 text-[11px] font-bold text-[#22320e]">
                {queuedCount} {tt.plannedBadge}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 text-[12px] sm:grid-cols-3">
              <label className="flex flex-col gap-1 font-semibold text-[#2a2a2d]">
                <span>{tt.minGap}</span>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={dripConfig.minGapMinutes}
                  onChange={(e) =>
                    setDripConfig((c) => ({ ...c, minGapMinutes: Number(e.target.value) || 3 }))
                  }
                  className="rounded-xl border border-[#dad6c9] bg-[#f7f5f0] px-3 py-2 text-[13px] font-normal"
                />
              </label>
              <label className="flex flex-col gap-1 font-semibold text-[#2a2a2d]">
                <span>{tt.maxGap}</span>
                <input
                  type="number"
                  min={1}
                  max={120}
                  value={dripConfig.maxGapMinutes}
                  onChange={(e) =>
                    setDripConfig((c) => ({ ...c, maxGapMinutes: Number(e.target.value) || 8 }))
                  }
                  className="rounded-xl border border-[#dad6c9] bg-[#f7f5f0] px-3 py-2 text-[13px] font-normal"
                />
              </label>
              <label className="flex flex-col gap-1 font-semibold text-[#2a2a2d]">
                <span>{tt.dailyCap}</span>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={dripConfig.dailyCap}
                  onChange={(e) =>
                    setDripConfig((c) => ({ ...c, dailyCap: Number(e.target.value) || 25 }))
                  }
                  className="rounded-xl border border-[#dad6c9] bg-[#f7f5f0] px-3 py-2 text-[13px] font-normal"
                />
              </label>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
              <label className="inline-flex cursor-pointer items-center gap-2 text-[12px] font-medium text-[#2a2a2d]">
                <input
                  type="checkbox"
                  checked={dripConfig.businessHoursOnly}
                  onChange={(e) =>
                    setDripConfig((c) => ({ ...c, businessHoursOnly: e.target.checked }))
                  }
                  className="accent-[#0d0d10]"
                />
                <span>{tt.businessHours}</span>
              </label>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleTogglePause}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#dad6c9] bg-white px-4 py-2 text-[12px] font-semibold text-[#0d0d10]"
                >
                  {dripConfig.paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                  <span>{dripConfig.paused ? tt.resumeBtn : tt.pauseBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={handleScheduleAllDrafts}
                  disabled={scheduling}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#0d0d10] bg-[#bfd58f] px-4 py-2 text-[12.5px] font-bold text-[#0d0d10]"
                >
                  <CalendarClock className="h-3.5 w-3.5" />
                  <span>{scheduling ? tt.schedulingBtn : tt.scheduleBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSendNext()}
                  disabled={sending || queuedCount === 0}
                  className="obsidian-pill inline-flex cursor-pointer items-center gap-1.5 px-4 py-2 text-[12.5px] font-semibold disabled:opacity-45"
                >
                  <Send className="h-3.5 w-3.5 text-[#bfd58f]" />
                  <span>{sending ? tt.sendingBtn : tt.sendNextBtn}</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Pipeline Search Bar */}
        {applications.length > 0 && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="relative w-full max-w-xs">
              <Search className="pointer-events-none absolute top-1/2 start-3 h-3.5 w-3.5 -translate-y-1/2 text-[#8a8780]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={tt.filterAppsPlaceholder}
                aria-label={tt.filterAppsPlaceholder}
                className="w-full rounded-full border border-[#dad6c9] bg-white py-2 pe-4 ps-9 text-[12.5px] text-[#0d0d10] outline-none transition focus:border-[#0d0d10]"
              />
            </div>
          </div>
        )}

        {loadingPipeline ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 xl:grid-cols-5" aria-label={tt.loadingLabel}>
            {[1, 2, 3, 4, 5].map((n) => (
              <div key={n} className="h-52 animate-pulse rounded-[24px] border border-[#dad6c9] bg-[#f7f5f0] p-4" />
            ))}
          </div>
        ) : applications.length === 0 ? (
          <div className="tactile-card flex flex-col items-center justify-center gap-3 p-10 text-center">
            <div className="text-[18px] font-bold text-[#0d0d10]">{tt.emptyPipelineTitle}</div>
            <p className="max-w-md text-[13.5px] text-[#5c5a54]">{tt.emptyPipelineDesc}</p>
            <Link
              href="/studio"
              className="obsidian-pill mt-1 inline-flex items-center gap-2 px-5 py-2.5 text-[13px] font-semibold no-underline"
            >
              <span>{tt.emptyPipelineBtn}</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <>
            {/* Mobile single-column stage chips */}
            <div className="mb-4 flex gap-1.5 overflow-x-auto pb-1 md:hidden">
              {KANBAN_COLUMN_DEFS.map((col) => {
                const count = visibleApps.filter((a) => a.status === col.id).length;
                const active = mobileStage === col.id;
                return (
                  <button
                    key={col.id}
                    type="button"
                    onClick={() => setMobileStage(col.id)}
                    className={`inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12px] font-semibold transition ${
                      active
                        ? "border-[#0d0d10] bg-[#0d0d10] text-[#fafaf7]"
                        : "border-[#dad6c9] bg-white text-[#2a2a2d]"
                    }`}
                  >
                    <span>{tt.columns[col.id]}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                        active ? "bg-[#bfd58f] text-[#0d0d10]" : "bg-[#efede8] text-[#5c5a54]"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* KANBAN CRM BOARD */}
            <section className="grid grid-cols-1 gap-4 md:grid-cols-3 xl:grid-cols-5">
              {KANBAN_COLUMN_DEFS.map((col) => {
                const colApps = visibleApps.filter((a) => a.status === col.id);
                const colTitle = tt.columns[col.id];
                return (
                  <div
                    key={col.id}
                    className={`rounded-[24px] border border-[#dad6c9] bg-[#f7f5f0] p-3.5 ${
                      col.id === mobileStage ? "block" : "hidden md:block"
                    }`}
                  >
                    <div className="mb-3 flex items-center justify-between px-1">
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${col.badgeClass}`}>
                        {colTitle}
                      </span>
                      <span className="text-[12px] font-bold text-[#5c5a54]">{colApps.length}</span>
                    </div>

                    <div className="space-y-2.5">
                      {colApps.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-[#dad6c9] p-4 text-center text-[11.5px] text-[#8a8780]">
                          {tt.noItems}
                        </div>
                      ) : (
                        colApps.map((app) => {
                          const followUpDue = needsFollowUpReminder(app);
                          return (
                            <div key={app.id} className="rounded-2xl bg-white p-3.5 shadow-xs">
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0" dir="ltr">
                                  <div className="truncate text-[13px] font-bold text-[#0d0d10]">
                                    {app.company}
                                  </div>
                                  <div className="truncate text-[11px] text-[#5c5a54]">
                                    {app.city || app.sourcePortal} · {(app.bundleSizeBytes / 1024).toFixed(0)} KB
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteApp(app.id)}
                                  className="cursor-pointer rounded p-1 text-[#8a8780] hover:text-red-700"
                                  title="Delete"
                                  aria-label={`Delete ${app.company}`}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>

                              {app.scheduledAt && app.status === "queued" && (
                                <div className="mt-2 rounded-lg bg-[#fff6db] px-2 py-1 text-[10.5px] font-medium text-[#5e4000]">
                                  {tt.plannedLabel}:{" "}
                                  <span dir="ltr">
                                    {new Date(app.scheduledAt).toLocaleString(
                                      lang === "de" ? "de-DE" : lang === "ar" ? "ar-EG" : "en-GB",
                                      {
                                        weekday: "short",
                                        hour: "2-digit",
                                        minute: "2-digit",
                                      }
                                    )}
                                  </span>
                                </div>
                              )}

                              {followUpDue && (
                                <div className="mt-2 rounded-lg bg-amber-100 px-2 py-1 text-[10.5px] font-bold text-amber-900">
                                  {tt.followUpBadge}
                                </div>
                              )}

                              <div className="mt-3 flex flex-wrap items-center justify-between gap-1.5 border-t border-[#efede8] pt-2.5">
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setReviewApp(app)}
                                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#f7f5f0] px-2 py-1 text-[11px] font-semibold text-[#0d0d10] hover:bg-[#e5e2da]"
                                  >
                                    <Mail className="h-3 w-3" /> {tt.emailBtn}
                                  </button>
                                  <a
                                    href={`/api/applications/${app.id}?download=pdf`}
                                    className="inline-flex items-center gap-1 rounded-lg bg-[#f7f5f0] px-2 py-1 text-[11px] font-semibold text-[#0d0d10] no-underline hover:bg-[#e5e2da]"
                                  >
                                    <Download className="h-3 w-3" /> {tt.pdfBtn}
                                  </a>
                                </div>

                                <select
                                  value={app.status}
                                  aria-label={`Change status for ${app.company}`}
                                  onChange={(e) =>
                                    handleStatusChange(app.id, e.target.value as ApplicationStatus)
                                  }
                                  className="cursor-pointer rounded-lg border border-[#dad6c9] bg-white px-1.5 py-1 text-[10.5px] font-medium text-[#2a2a2d] outline-none"
                                >
                                  {KANBAN_COLUMN_DEFS.map((c) => (
                                    <option key={c.id} value={c.id}>
                                      {tt.columns[c.id]}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                );
              })}
            </section>
          </>
        )}
      </main>

      {/* EMAIL REVIEW & DISPATCH MODAL */}
      {reviewApp && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setReviewApp(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[28px] bg-[#efede8] p-6 shadow-2xl md:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#dad6c9] pb-4">
              <div>
                <div className="eyebrow mb-1">{tt.modalEyebrow}</div>
                <h3 className="text-[20px] font-bold text-[#0d0d10]" dir="ltr">{reviewApp.company}</h3>
                <div className="text-[12px] text-[#5c5a54]">
                  {tt.modalTo}: <span dir="ltr">{reviewApp.recipientEmail || "—"}</span> · {tt.modalAttachment}:{" "}
                  <span dir="ltr">{reviewApp.bundlePageCount}</span> {tt.modalPages} (
                  <span dir="ltr">{(reviewApp.bundleSizeBytes / 1024).toFixed(0)} KB</span>)
                </div>
              </div>
              <button
                type="button"
                onClick={() => setReviewApp(null)}
                aria-label="Close modal"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#dad6c9] bg-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <label className="flex flex-col gap-1 text-[12px] font-semibold text-[#2a2a2d]">
                <span>{tt.modalSubject}</span>
                <input
                  type="text"
                  dir="ltr"
                  value={reviewApp.emailSubject}
                  onChange={(e) =>
                    setReviewApp({ ...reviewApp, emailSubject: e.target.value })
                  }
                  className="rounded-xl border border-[#dad6c9] bg-white px-3 py-2 text-[13px] font-normal text-[#0d0d10]"
                />
              </label>

              <label className="flex flex-col gap-1 text-[12px] font-semibold text-[#2a2a2d]">
                <span>{tt.modalBody}</span>
                <textarea
                  rows={8}
                  dir="ltr"
                  value={reviewApp.emailBody}
                  onChange={(e) =>
                    setReviewApp({ ...reviewApp, emailBody: e.target.value })
                  }
                  className="rounded-xl border border-[#dad6c9] bg-white p-3 text-[13px] font-normal text-[#0d0d10]"
                />
              </label>

              <label className="flex flex-col gap-1 text-[12px] font-semibold text-[#2a2a2d]">
                <span>{tt.modalNotes}</span>
                <input
                  type="text"
                  placeholder={tt.modalNotesPlaceholder}
                  value={reviewApp.notes}
                  onChange={(e) => setReviewApp({ ...reviewApp, notes: e.target.value })}
                  className="rounded-xl border border-[#dad6c9] bg-white px-3 py-2 text-[13px] font-normal text-[#0d0d10]"
                />
              </label>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2">
                {reviewApp.recipientEmail && (
                  <a
                    href={`mailto:${encodeURIComponent(reviewApp.recipientEmail)}?subject=${encodeURIComponent(
                      reviewApp.emailSubject
                    )}&body=${encodeURIComponent(reviewApp.emailBody)}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#dad6c9] bg-white px-4 py-2 text-[12.5px] font-semibold text-[#0d0d10] no-underline"
                  >
                    {tt.modalMailto}
                  </a>
                )}
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleSaveReviewEmail}
                  className="cursor-pointer rounded-full border border-[#dad6c9] bg-white px-4 py-2 text-[12.5px] font-semibold text-[#0d0d10]"
                >
                  {tt.modalSave}
                </button>
                <button
                  type="button"
                  onClick={() => handleSendNext(reviewApp.id)}
                  disabled={sending || !reviewApp.recipientEmail}
                  className="obsidian-pill inline-flex cursor-pointer items-center gap-2 px-5 py-2 text-[12.5px] font-semibold disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5 text-[#bfd58f]" />
                  <span>{sending ? tt.sendingBtn : tt.modalSendNow}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      <FloatingToast message={toast} />
      <MobileWorkspaceNav activePath="/tracker" />
    </>
  );
}
