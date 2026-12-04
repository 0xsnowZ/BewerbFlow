"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  Layers,
  Play,
  Send,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { MotionChoreographer } from "@/components/ui/MotionChoreographer";
import { Navbar } from "@/components/landing/Navbar";
import { Din5008PreviewSheet } from "@/components/studio/Din5008PreviewSheet";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useLanguage } from "@/components/ui/LanguageProvider";
import {
  buildGenericLandingLetter,
  LANDING_GENERIC_AUDIT_FIXES,
  LANDING_GENERIC_CANDIDATE,
  PacketTabId,
  SAMPLE_LEADS,
} from "@/lib/sample-portfolio";

export function LandingView() {
  const { lang, dir, t: dict } = useLanguage();
  const t = dict.landing;
  const nav = dict.nav;
  const isRtl = dir === "rtl";
  const [activeTab, setActiveTab] = useState<PacketTabId>("anschreibe");
  const [leadIdx, setLeadIdx] = useState(0);
  const [showAuditModal, setShowAuditModal] = useState(false);

  const previewTabs: { id: PacketTabId; label: string }[] = [
    { id: "deckblatt", label: lang === "ar" ? "الغلاف" : "Deckblatt" },
    { id: "anschreibe", label: lang === "ar" ? "رسالة الدافع" : "Motivationsschreiben" },
    { id: "lebenslauf", label: lang === "ar" ? "السيرة الذاتية" : "Lebenslauf" },
    { id: "arbeitsproben", label: lang === "ar" ? "نماذج العمل" : "Arbeitsproben" },
  ];

  const currentLead = SAMPLE_LEADS[leadIdx];

  return (
    <MotionChoreographer>
      <Navbar activePath="/" />

      <main className="relative z-10">
        {/* ============ HERO ============ */}
        <section className="mx-auto max-w-[1380px] px-4 pt-24 pb-6 text-center sm:px-5 sm:pt-28 md:px-10 md:pt-36 md:pb-8">
          <h1 className="headline mx-auto max-w-[1280px] text-[clamp(34px,8.2vw,120px)] font-extrabold leading-[1.03] tracking-[-0.045em] text-[#0d0d10]">
            <div className="line line-1 flex flex-wrap items-center justify-center gap-2.5 py-1 sm:gap-4 md:gap-7">
              <span className="word inline-block overflow-hidden pb-2 -mb-2">
                <span className="inline-block">{t.w1}</span>
              </span>
              <span className="word inline-block overflow-hidden pb-2 -mb-2">
                <span className="inline-block">{t.w2}</span>
              </span>
            </div>

            <div className="line line-2 flex flex-wrap items-center justify-center gap-3 py-1 md:gap-6">
              <span
                className="inline-pill-art"
                id="inlineImg"
                aria-hidden="true"
                title="German Cover Sheet & CV Preview"
              >
                <span className="relative z-10 flex items-center gap-1.5 rounded-xl bg-white/95 px-3 py-1.5 text-[11px] font-bold tracking-normal text-[#0d0d10] shadow-md md:px-4 md:py-2 md:text-[13px]">
                  <FileText className="h-3.5 w-3.5 text-[#5c7838] md:h-4 md:w-4" />
                  <span>{t.inlinePill}</span>
                </span>
              </span>

              <span className="word inline-block overflow-hidden pb-2 -mb-2">
                <span className="inline-block">{t.w3}</span>
              </span>

              <span className="idea-pill" id="ideaPill">
                <span className="txt text-start text-[clamp(11px,1.15vw,17px)] font-semibold leading-[1.15] tracking-[-0.015em] text-[#0d0d10]">
                  {t.pillLine1}
                  <br />
                  {t.pillLine2}
                </span>
                <span className="leaf text-[#fafaf7]">
                  <Check className="relative z-10 h-5 w-5 stroke-[2.8]" />
                </span>
              </span>
            </div>

            <div className="line line-3 flex flex-wrap items-center justify-center gap-4 py-1 md:gap-7">
              <span className="word inline-block overflow-hidden pb-2 -mb-2">
                <span className="inline-block">{t.w4}</span>
              </span>
              <span className="word inline-block overflow-hidden pb-2 -mb-2">
                <span className="inline-block">{t.w5}</span>
              </span>
            </div>
          </h1>
        </section>

        {/* ============ 3-COLUMN SHOWCASE BENTO ============ */}
        <section className="below mx-auto grid max-w-[1400px] grid-cols-1 gap-8 px-4 pt-6 pb-16 sm:px-5 lg:grid-cols-[1fr_1.65fr_1fr] md:px-10 md:pt-12 md:pb-24">
          {/* LEFT COLUMN */}
          <div className="col-left flex flex-col items-start gap-7 lg:pt-16">
            <div>
              <h3 className="text-[22px] font-bold tracking-[-0.025em] text-[#0d0d10]">
                {t.leftTitle}
              </h3>
              <p className="mt-3 max-w-[340px] text-[13.5px] leading-[1.55] text-[#2a2a2d] lg:max-w-[260px]">
                {t.leftDesc}
              </p>
              <button
                type="button"
                onClick={() => setShowAuditModal(true)}
                className={`mt-4 min-h-[36px] cursor-pointer border-none bg-transparent p-0 text-[12px] font-semibold text-[#0d0d10] underline underline-offset-4 transition-opacity hover:opacity-70 ${
                  isRtl ? "" : "uppercase tracking-[0.08em]"
                }`}
              >
                {t.leftLink}
              </button>
            </div>

            <div className="mini-well w-full max-w-[320px] lg:max-w-[290px]">
              <div className="mini-art-stone relative mb-3.5 flex h-[142px] w-full flex-col justify-between overflow-hidden rounded-[20px] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-bold text-[#0d0d10] shadow-xs">
                    {t.miniTag}
                  </span>
                  <span className="rounded-full bg-[#0d0d10] px-2.5 py-0.5 text-[9.5px] font-semibold text-[#bfd58f]" dir="ltr">
                    3,4 MB PDF
                  </span>
                </div>
                <div className="rounded-xl border border-black/5 bg-white/95 p-2.5 shadow-xs">
                  <div className="text-[10.5px] font-bold text-[#0d0d10]">{t.miniTitle}</div>
                  <div className="mt-0.5 text-[9.5px] text-[#5c5a54]">{t.miniSub}</div>
                </div>
              </div>
              <div className="text-[14px] font-semibold tracking-[-0.01em] text-[#0d0d10]">
                {t.miniLabel}
              </div>
            </div>
          </div>

          {/* CENTER SHOWCASE */}
          <div className="col-center order-first relative lg:order-none">
            <div className="try-pill-wrap mb-4 flex justify-center">
              <Link
                href="/studio"
                className="obsidian-pill inline-flex items-center gap-2 whitespace-nowrap px-6 py-3 text-[13.5px] font-medium no-underline shadow-xl sm:px-7 sm:py-3.5 sm:text-[14px]"
              >
                <Sparkles className="h-4 w-4 text-[#bfd58f]" />
                <span>{t.tryBtn}</span>
              </Link>
            </div>

            <div
              className="showcase-canvas flex min-h-[380px] flex-col justify-between p-4 sm:min-h-[450px] md:min-h-[470px] md:p-7"
              id="bigImage"
            >
              {/* Interactive live target company + tab selector */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white/88 p-2 shadow-sm backdrop-blur-md">
                <div className="flex flex-wrap gap-1">
                  {previewTabs.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`cursor-pointer rounded-xl px-2.5 py-1.5 text-[11px] font-semibold transition ${
                        activeTab === tab.id
                          ? "bg-[#0d0d10] text-[#fafaf7]"
                          : "bg-transparent text-[#2a2a2d] hover:bg-black/5"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5">
                  <select
                    value={leadIdx}
                    onChange={(e) => setLeadIdx(Number(e.target.value))}
                    aria-label="Select target company lead"
                    className="max-w-[175px] cursor-pointer truncate rounded-xl border border-[#dad6c9] bg-white px-2.5 py-1 text-[11px] font-medium text-[#0d0d10] outline-none"
                  >
                    {SAMPLE_LEADS.map((lead, i) => (
                      <option key={lead.id} value={i}>
                        {lead.company.split(" ").slice(0, 2).join(" ")} ({lead.city})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setShowAuditModal(true)}
                    aria-label="Inspect raw PDF fixes"
                    title="Inspect raw 10-page PDF fixes"
                    className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[#0d0d10] text-[#bfd58f] transition hover:opacity-90"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                  </button>
                </div>
              </div>

              {/* Embedded A4 DIN 5008 mini document card */}
              <div className="relative z-10 mx-auto mt-3.5 w-full max-w-[440px]">
                <Din5008PreviewSheet
                  activeTab={activeTab}
                  lead={currentLead}
                  profile={LANDING_GENERIC_CANDIDATE}
                  customDraft={buildGenericLandingLetter(currentLead)}
                  customAttachments={LANDING_GENERIC_CANDIDATE.attachments}
                  compact
                />
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN */}
          <div className="col-right flex flex-col gap-8 lg:pt-16">
            <div className="flex items-center gap-3.5">
              <div className="inline-flex">
                {[
                  { initials: "LW", bg: "bg-[#0d0d10] text-[#bfd58f]" },
                  { initials: "LB", bg: "bg-[#bfd58f] text-[#0d0d10]" },
                  { initials: "TK", bg: "bg-[#e26a4d] text-white" },
                ].map((av, idx) => (
                  <div
                    key={av.initials}
                    className={`flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#efede8] text-[11px] font-bold shadow-sm ${av.bg} ${
                      idx > 0 ? "-ms-2.5" : ""
                    }`}
                  >
                    {av.initials}
                  </div>
                ))}
              </div>
              <div className="whitespace-pre-line text-[13px] font-medium leading-[1.3] text-[#0d0d10]">
                {t.expertsTxt}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div
                className="stat-count flex items-baseline gap-1 text-[38px] font-extrabold tracking-[-0.04em] text-[#0d0d10]"
                data-count="120"
              >
                <span>120</span>
                <small className="text-[20px] font-bold text-[#2a2a2d]">+</small>
              </div>
              <p className="max-w-[210px] text-[13px] leading-[1.45] text-[#2a2a2d]">
                {t.statDesc}
              </p>
            </div>

            <div className="mini-well w-full max-w-[320px] lg:max-w-[290px]">
              <div className="flex flex-col justify-between rounded-[20px] bg-[#0d0d10] p-4 text-[#fafaf7] shadow-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-white/12 px-2.5 py-0.5 text-[10px] font-semibold text-[#fafaf7]">
                    {t.ocrVaultChip}
                  </span>
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#bfd58f]/20 text-[#bfd58f]">
                    <ShieldCheck className="h-4 w-4" />
                  </span>
                </div>
                <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.06] p-2.5" dir="ltr">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-[#bfd58f]">telc Deutsch B2</span>
                    <span className="rounded-full bg-[#bfd58f] px-2 py-0.5 text-[9px] font-bold text-[#0d0d10]">
                      Ready
                    </span>
                  </div>
                  <div className="mt-1 text-[10px] text-white/70">
                    Timeline verified · Gap check OK
                  </div>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between text-[13px] font-semibold tracking-[-0.01em] text-[#0d0d10]">
                <span>{t.ocrVaultChip}</span>
                <span className="text-[11px] font-bold text-[#5c7838]" dir="ltr">100%</span>
              </div>
            </div>
          </div>
        </section>

        {/* ============ SECTION 2: FEATURES BENTO ============ */}
        <section id="features" className="mx-auto max-w-[1320px] px-5 py-16 md:px-10 md:py-20">
          <div className="features-head mb-12 flex flex-wrap items-end justify-between gap-8">
            <div>
              <div className="eyebrow mb-3.5">{t.featEyebrow}</div>
              <h2 className="max-w-[680px] text-[clamp(32px,4.2vw,56px)] font-bold leading-[1.02] tracking-[-0.03em] text-[#0d0d10]">
                {t.featTitle1}
                <br />
                {t.featTitle2}
              </h2>
            </div>
            <p className="max-w-[360px] text-[15px] leading-[1.55] text-[#2a2a2d]">{t.featSub}</p>
          </div>

          <div className="features-grid grid grid-cols-1 gap-6 md:grid-cols-3">
            <article className="feat-card tactile-card flex flex-col gap-4 p-7 transition-transform duration-500 hover:-translate-y-2">
              <div className="feat-icon ic-1">
                <FileText className="h-7 w-7" />
              </div>
              <h3 className="text-[22px] font-bold tracking-[-0.025em] text-[#0d0d10]">
                {t.feat1Title}
              </h3>
              <p className="flex-1 text-[14px] leading-[1.55] text-[#2a2a2d]">
                {t.feat1Desc}
              </p>
              <Link
                href="/studio"
                className={`inline-flex items-center gap-2 text-[12px] font-semibold text-[#0d0d10] no-underline hover:gap-3 ${
                  isRtl ? "" : "uppercase tracking-[0.08em]"
                }`}
              >
                <span>{t.feat1Cta}</span>
                <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
              </Link>
            </article>

            <article className="feat-card tactile-card flex flex-col gap-4 p-7 transition-transform duration-500 hover:-translate-y-2">
              <div className="feat-icon ic-2">
                <Layers className="h-7 w-7" />
              </div>
              <h3 className="text-[22px] font-bold tracking-[-0.025em] text-[#0d0d10]">
                {t.feat2Title}
              </h3>
              <p className="flex-1 text-[14px] leading-[1.55] text-[#2a2a2d]">
                {t.feat2Desc}
              </p>
              <Link
                href="/studio?tab=arbeitsproben"
                className={`inline-flex items-center gap-2 text-[12px] font-semibold text-[#0d0d10] no-underline hover:gap-3 ${
                  isRtl ? "" : "uppercase tracking-[0.08em]"
                }`}
              >
                <span>{t.feat2Cta}</span>
                <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
              </Link>
            </article>

            <article className="feat-card tactile-card flex flex-col gap-4 p-7 transition-transform duration-500 hover:-translate-y-2">
              <div className="feat-icon ic-3">
                <Send className="h-7 w-7" />
              </div>
              <h3 className="text-[22px] font-bold tracking-[-0.025em] text-[#0d0d10]">
                {t.feat3Title}
              </h3>
              <p className="flex-1 text-[14px] leading-[1.55] text-[#2a2a2d]">
                {t.feat3Desc}
              </p>
              <Link
                href="/about#standards"
                className={`inline-flex items-center gap-2 text-[12px] font-semibold text-[#0d0d10] no-underline hover:gap-3 ${
                  isRtl ? "" : "uppercase tracking-[0.08em]"
                }`}
              >
                <span>{t.feat3Cta}</span>
                <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
              </Link>
            </article>
          </div>
        </section>

        {/* ============ SECTION 3: AUTOAZUBI BRIDGE ============ */}
        <section id="autoazubi" className="mx-auto max-w-[1320px] px-5 py-12 md:px-10 md:py-16">
          <div className="tactile-card grid grid-cols-1 items-center gap-8 p-7 md:grid-cols-2 md:p-10">
            <div>
              <div className="eyebrow mb-3">{t.bridgeEyebrow}</div>
              <h2 className="text-[clamp(26px,3.2vw,42px)] font-bold leading-[1.08] tracking-[-0.03em] text-[#0d0d10]">
                {t.bridgeTitle}
              </h2>
              <p className="mt-4 text-[14.5px] leading-[1.6] text-[#2a2a2d]">
                {t.bridgeDesc}
              </p>
              <div className="mt-6 flex flex-wrap gap-2" dir="ltr">
                {["Company Name", "Job Title", "Email", "Street / PLZ / City", "Contact Person", "Website"].map(
                  (col) => (
                    <span
                      key={col}
                      className="rounded-full border border-[#dad6c9] bg-[#f7f5f0] px-3 py-1 text-[11.5px] font-medium text-[#2a2a2d]"
                    >
                      {col}
                    </span>
                  )
                )}
              </div>
            </div>

            <div className="rounded-3xl border border-[#dad6c9] bg-[#f7f5f0] p-5">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2 text-[13px] font-bold text-[#0d0d10]">
                  <FileSpreadsheet className="h-4 w-4 text-[#5c7838]" />
                  <span dir="ltr">autoazubi_leads_2026-12-03.xlsx</span>
                </div>
                <span className="rounded-full bg-[#bfd58f] px-2.5 py-0.5 text-[10.5px] font-bold text-[#0d0d10]">
                  {t.bridgeColsBadge}
                </span>
              </div>

              <div className="space-y-2.5">
                {SAMPLE_LEADS.map((lead) => (
                  <div
                    key={lead.id}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-white p-3 shadow-xs"
                  >
                    <div className="min-w-0" dir="ltr">
                      <div className="truncate text-[13px] font-semibold text-[#0d0d10]">{lead.company}</div>
                      <div className="truncate text-[11.5px] text-[#5c5a54]">
                        {lead.salutation} · {lead.plz} {lead.city}
                      </div>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#bfd58f]/50 px-2.5 py-1 text-[10.5px] font-semibold text-[#354b19]">
                      <FileCheck2 className="h-3 w-3" /> {t.bridgeReady}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ============ SECTION 4: PRICING ============ */}
        <section id="pricing" className="mx-auto max-w-[1320px] px-5 py-14 md:px-10 md:py-20">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="eyebrow mb-3">{t.pricingEyebrow}</div>
              <h2 className="text-[clamp(28px,3.6vw,46px)] font-bold tracking-[-0.03em] text-[#0d0d10]">
                {t.pricingTitle}
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                name: t.tier1Name,
                price: "€0",
                period: t.tier1Period,
                highlight: false,
                items: t.tier1Items,
              },
              {
                name: t.tier2Name,
                price: "€15",
                period: t.tier2Period,
                highlight: true,
                items: t.tier2Items,
              },
              {
                name: t.tier3Name,
                price: "€69",
                period: t.tier3Period,
                highlight: false,
                items: t.tier3Items,
              },
            ].map((tier) => (
              <div
                key={tier.name}
                className={`rounded-[26px] p-7 ${
                  tier.highlight
                    ? "bg-[#0d0d10] text-[#fafaf7] shadow-2xl"
                    : "tactile-card text-[#0d0d10]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[14px] font-semibold">{tier.name}</span>
                  {tier.highlight && (
                    <span className="rounded-full bg-[#bfd58f] px-2.5 py-0.5 text-[10.5px] font-bold text-[#0d0d10]">
                      {t.tier2Badge}
                    </span>
                  )}
                </div>
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="text-[40px] font-extrabold tracking-[-0.04em]" dir="ltr">{tier.price}</span>
                  <span className={`text-[12.5px] ${tier.highlight ? "text-white/65" : "text-[#8a8780]"}`}>
                    {tier.period}
                  </span>
                </div>
                <ul className="mt-6 space-y-2.5 text-[13.5px]">
                  {tier.items.map((it) => (
                    <li key={it} className="flex items-center gap-2">
                      <Check
                        className={`h-4 w-4 shrink-0 ${tier.highlight ? "text-[#bfd58f]" : "text-[#5c7838]"}`}
                      />
                      <span>{it}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href="/studio"
                  className={`mt-7 inline-flex w-full items-center justify-center rounded-full px-5 py-3 text-[13.5px] font-semibold no-underline transition ${
                    tier.highlight
                      ? "bg-white text-[#0d0d10] hover:bg-[#bfd58f]"
                      : "bg-[#0d0d10] text-white hover:opacity-90"
                  }`}
                >
                  {t.tryBtn}
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* ============ SECTION 5: OBSIDIAN CTA ============ */}
        <section className="cta-section mx-auto max-w-[1320px] px-5 pt-6 pb-20 md:px-10 md:pb-28">
          <div className="cta-obsidian grid grid-cols-1 items-center gap-10 p-9 md:grid-cols-[1.5fr_1fr] md:p-16">
            <div className="relative z-10">
              <BrandLogo tone="light" size="sm" showBadge className="mb-5" />
              <h2 className="text-[clamp(32px,4.2vw,58px)] font-extrabold leading-[1.03] tracking-[-0.035em]">
                {t.ctaLine1}
                <br />
                <em className="cta-gradient-em">{t.ctaEm}</em>.
              </h2>
            </div>

            <div className="relative z-10">
              <p className="mb-6 text-[15px] leading-[1.55] text-white/70">{t.ctaDesc}</p>
              <Link
                href="/studio"
                className="cta-btn inline-flex items-center gap-2.5 rounded-full bg-white px-7 py-3.5 text-[14px] font-semibold text-[#0d0d10] no-underline shadow-xl transition-transform hover:-translate-y-0.5"
              >
                <span>{t.ctaBtn}</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <footer className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#dad6c9] pt-6 text-[12.5px] text-[#5c5a54]">
            <Link href="/" className="group inline-flex items-center no-underline">
              <BrandLogo size="sm" showBadge subtitle={t.footerLeft} />
            </Link>
            <div className="flex flex-wrap items-center gap-5">
              <Link href="/vault" className="text-[#2a2a2d] hover:text-[#0d0d10]">
                {nav.vault}
              </Link>
              <Link href="/studio" className="text-[#2a2a2d] hover:text-[#0d0d10]">
                {nav.studio}
              </Link>
              <Link href="/tracker" className="text-[#2a2a2d] hover:text-[#0d0d10]">
                {nav.tracker}
              </Link>
              <Link href="/about" className="text-[#2a2a2d] hover:text-[#0d0d10]">
                {nav.about}
              </Link>
            </div>
          </footer>
        </section>
      </main>

      {/* ============ 10-PAGE SAMPLE AUDIT MODAL ============ */}
      {showAuditModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setShowAuditModal(false)}
        >
          <div
            className="max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-[28px] bg-[#efede8] p-6 shadow-2xl md:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#dad6c9] pb-4">
              <div>
                <div className="eyebrow mb-1.5">{t.auditEyebrow}</div>
                <h3 className="text-[22px] font-bold tracking-[-0.02em] text-[#0d0d10]">
                  {t.auditTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAuditModal(false)}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#dad6c9] bg-white text-[#0d0d10]"
                aria-label={t.close}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-3">
              {LANDING_GENERIC_AUDIT_FIXES.map((fix) => (
                <div key={fix.id} className="rounded-2xl bg-white p-4 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11.5px] font-bold text-[#0d0d10]">{fix.page}</span>
                    <span className="rounded-full bg-[#bfd58f]/60 px-2.5 py-0.5 text-[10px] font-bold text-[#354b19]">
                      {fix.category}
                    </span>
                  </div>
                  <div className="mt-2 grid grid-cols-1 gap-2 text-[12px] md:grid-cols-2">
                    <div className="rounded-xl bg-amber-50 p-2.5 text-amber-950">
                      <div className={`text-[9.5px] font-bold opacity-70 ${isRtl ? "" : "uppercase tracking-wider"}`}>
                        {t.auditBefore}
                      </div>
                      <div className="mt-0.5" dir="ltr">{fix.before}</div>
                    </div>
                    <div className="rounded-xl bg-[#eef4df] p-2.5 text-[#22320e]">
                      <div className={`text-[9.5px] font-bold opacity-70 ${isRtl ? "" : "uppercase tracking-wider"}`}>
                        {t.auditAfter}
                      </div>
                      <div className="mt-0.5 font-medium" dir="ltr">{fix.after}</div>
                    </div>
                  </div>
                  <div className="mt-2 text-[11.5px] text-[#5c5a54]">{fix.impact}</div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowAuditModal(false)}
                className="cursor-pointer rounded-full border border-[#dad6c9] bg-white px-5 py-2.5 text-[13px] font-semibold text-[#0d0d10]"
              >
                {t.close}
              </button>
              <Link
                href="/studio"
                className="obsidian-pill inline-flex items-center gap-2 px-6 py-2.5 text-[13px] font-semibold no-underline"
              >
                <span>{t.openStudioCta}</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </MotionChoreographer>
  );
}
