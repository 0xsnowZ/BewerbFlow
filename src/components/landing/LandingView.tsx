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
import {
  AUDIT_FIXES,
  PacketTabId,
  SAMPLE_LEADS,
} from "@/lib/sample-portfolio";

const HERO_COPY = {
  en: {
    w1: "Turn",
    w2: "Every Lead",
    w3: "Into",
    pillLine1: "DIN 5008",
    pillLine2: "Ready PDF",
    w4: "Hired",
    w5: "Results",
    leftTitle: "German precision engine",
    leftDesc:
      "Turn raw certificates and AutoAzubi Excel exports into typo-free DIN 5008 Motivationsschreiben, CVs, and merged PDFs.",
    leftLink: "Inspect 10-page PDF audit →",
    miniLabel: "Arbeitsproben & PPE Visual Proof",
    tryBtn: "Open Sample Studio",
    expertsTxt: "Tailored for\nDACH Ausbildung",
    statDesc: "Personalized DIN 5008 packets built per hour.",
    featEyebrow: "Why BewerbFlow · The Studio",
    featTitle1: "Less blank pages.",
    featTitle2: "More interviews.",
    featSub:
      "Purpose-built around German HR expectations — from formal Ansprechpartner greetings to compressed < 5 MB certificate bundles.",
    bridgeEyebrow: "Decoupled Architecture · Clean Bridge",
    bridgeTitle: "Works standalone or seamlessly with AutoAzubi.",
    ctaLine1: "Send applications",
    ctaEm: "that get answered",
    ctaDesc:
      "Start with 3 complete tailored application packets free. No credit card required. EU Frankfurt GDPR hosting.",
    ctaBtn: "Launch Sample Studio",
  },
  de: {
    w1: "Aus",
    w2: "Jedem Lead",
    w3: "wird",
    pillLine1: "DIN 5008",
    pillLine2: "PDF-Mappe",
    w4: "Echte",
    w5: "Zusagen",
    leftTitle: "Präzision nach deutscher Norm",
    leftDesc:
      "Verwandle Zeugnisse und AutoAzubi-Excel-Exporte in fehlerfreie DIN-5008-Anschreiben, Lebensläufe und komprimierte PDFs.",
    leftLink: "10-Seiten-PDF-Audit ansehen →",
    miniLabel: "Arbeitsproben & Praxis-Nachweise",
    tryBtn: "Muster-Studio öffnen",
    expertsTxt: "Speziell für\nDACH-Ausbildung",
    statDesc: "Personalisierte DIN-5008-Bewerbungen pro Stunde.",
    featEyebrow: "Warum BewerbFlow · Das Studio",
    featTitle1: "Weniger leere Seiten.",
    featTitle2: "Mehr Einladungen.",
    featSub:
      "Entwickelt für deutsche Personalabteilungen — von korrekter Ansprechpartner-Anrede bis zur komprimierten < 5-MB-Anlage.",
    bridgeEyebrow: "Saubere Trennung · Nahtlose Brücke",
    bridgeTitle: "Eigenständig nutzbar oder direkt mit AutoAzubi.",
    ctaLine1: "Bewerbungen senden,",
    ctaEm: "die überzeugen",
    ctaDesc:
      "Starte kostenlos mit 3 vollständigen Bewerbungspaketen. Keine Kreditkarte nötig. DSGVO-konform in der EU.",
    ctaBtn: "Muster-Studio starten",
  },
} as const;

const PREVIEW_TABS: { id: PacketTabId; label: string }[] = [
  { id: "deckblatt", label: "Deckblatt" },
  { id: "anschreibe", label: "Motivationsschreiben" },
  { id: "lebenslauf", label: "Lebenslauf" },
  { id: "arbeitsproben", label: "Arbeitsproben" },
];

export function LandingView() {
  const [lang, setLang] = useState<"en" | "de">("en");
  const [activeTab, setActiveTab] = useState<PacketTabId>("anschreibe");
  const [leadIdx, setLeadIdx] = useState(0);
  const [showAuditModal, setShowAuditModal] = useState(false);

  const t = HERO_COPY[lang];
  const currentLead = SAMPLE_LEADS[leadIdx];

  return (
    <MotionChoreographer>
      <Navbar
        activePath="/"
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === "en" ? "de" : "en"))}
      />

      <main className="relative z-10">
        {/* ============ HERO ============ */}
        <section className="mx-auto max-w-[1380px] px-5 pt-28 pb-8 text-center md:px-10 md:pt-36">
          <h1 className="headline mx-auto max-w-[1280px] text-[clamp(44px,7.7vw,122px)] font-extrabold leading-[1.02] tracking-[-0.045em] text-[#0d0d10]">
            <div className="line line-1 flex flex-wrap items-center justify-center gap-4 py-1 md:gap-7">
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
                title="DIN 5008 Deckblatt & CV Preview"
              >
                <span className="relative z-10 flex items-center gap-1.5 rounded-xl bg-white/90 px-3 py-1.5 text-[11px] font-bold tracking-normal text-[#0d0d10] shadow-md md:px-4 md:py-2 md:text-[13px]">
                  <FileText className="h-3.5 w-3.5 text-[#5c7838] md:h-4 md:w-4" />
                  <span>CV + Anschreiben</span>
                </span>
              </span>

              <span className="word inline-block overflow-hidden pb-2 -mb-2">
                <span className="inline-block">{t.w3}</span>
              </span>

              <span className="idea-pill" id="ideaPill">
                <span className="txt text-left text-[clamp(11px,1.15vw,17px)] font-semibold leading-[1.15] tracking-[-0.015em] text-[#0d0d10]">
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
        <section className="below mx-auto grid max-w-[1400px] grid-cols-1 gap-8 px-5 pt-8 pb-20 lg:grid-cols-[1fr_1.65fr_1fr] md:px-10 md:pt-12 md:pb-24">
          {/* LEFT COLUMN */}
          <div className="col-left flex flex-col gap-8 lg:pt-16">
            <div>
              <h3 className="text-[22px] font-bold tracking-[-0.025em] text-[#0d0d10]">
                {t.leftTitle}
              </h3>
              <p className="mt-3 max-w-[260px] text-[13.5px] leading-[1.55] text-[#2a2a2d]">
                {t.leftDesc}
              </p>
              <button
                type="button"
                onClick={() => setShowAuditModal(true)}
                className="mt-4 cursor-pointer border-none bg-transparent p-0 text-[12px] font-semibold uppercase tracking-[0.08em] text-[#0d0d10] underline underline-offset-4 transition-opacity hover:opacity-70"
              >
                {t.leftLink}
              </button>
            </div>

            <div className="mini-well max-w-[290px]">
              <div className="mini-art-coral relative mb-3.5 flex h-[142px] w-full flex-col justify-between overflow-hidden rounded-[20px] p-3.5">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-white/85 px-2.5 py-0.5 text-[10px] font-bold text-[#0d0d10]">
                    Handwerk · SHK
                  </span>
                  <span className="rounded-full bg-[#0d0d10] px-2 py-0.5 text-[9.5px] font-semibold text-[#bfd58f]">
                    3,4 MB PDF
                  </span>
                </div>
                <div className="rounded-xl bg-white/90 p-2.5 shadow-sm backdrop-blur-xs">
                  <div className="text-[10px] font-bold text-[#0d0d10]">Youssef Boudada · Page 10</div>
                  <div className="mt-0.5 text-[9.5px] text-[#5c5a54]">
                    Lüftungskanal, Split-Klima & Dachmontage im PSA-Raster
                  </div>
                </div>
              </div>
              <div className="text-[14px] font-semibold tracking-[-0.01em] text-[#0d0d10]">
                {t.miniLabel}
              </div>
            </div>
          </div>

          {/* CENTER SHOWCASE */}
          <div className="col-center relative">
            <div className="try-pill-wrap absolute -top-5 left-1/2 z-20 -translate-x-1/2">
              <Link
                href="/studio"
                className="obsidian-pill inline-flex items-center gap-2 px-7 py-3.5 text-[14px] font-medium no-underline shadow-xl"
              >
                <Sparkles className="h-4 w-4 text-[#bfd58f]" />
                <span>{t.tryBtn}</span>
              </Link>
            </div>

            <div
              className="showcase-canvas flex min-h-[470px] flex-col justify-between p-5 pt-11 md:p-7 md:pt-12"
              id="bigImage"
            >
              <div className="sphere sp-1" />
              <div className="sphere sp-2" />
              <div className="sphere sp-3" />
              <div className="sphere sp-4" />
              <div className="sphere sp-5" />

              {/* Interactive live target company + tab selector */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white/85 p-2 shadow-sm backdrop-blur-md">
                <div className="flex flex-wrap gap-1">
                  {PREVIEW_TABS.map((tab) => (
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

                <select
                  value={leadIdx}
                  onChange={(e) => setLeadIdx(Number(e.target.value))}
                  aria-label="Select target company lead"
                  className="cursor-pointer rounded-xl border border-[#dad6c9] bg-white px-2.5 py-1 text-[11px] font-medium text-[#0d0d10] outline-none"
                >
                  {SAMPLE_LEADS.map((lead, i) => (
                    <option key={lead.id} value={i}>
                      {lead.company.split(" ").slice(0, 2).join(" ")} ({lead.city})
                    </option>
                  ))}
                </select>
              </div>

              {/* Embedded A4 DIN 5008 mini document card */}
              <div className="relative z-10 mx-auto mt-3.5 w-full max-w-[440px] transition-transform duration-300">
                <Din5008PreviewSheet activeTab={activeTab} lead={currentLead} compact />

                <button
                  type="button"
                  onClick={() => setShowAuditModal(true)}
                  aria-label="Inspect raw PDF fixes"
                  title="Inspect raw 10-page PDF fixes"
                  className="absolute right-3 bottom-3 flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-[#0d0d10]/85 text-[#fafaf7] shadow-lg backdrop-blur-md transition hover:scale-110"
                >
                  <Play className="ml-0.5 h-4 w-4 fill-current" />
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN */}
          <div className="col-right flex flex-col gap-8 lg:pt-16">
            <div className="flex items-center gap-3.5">
              <div className="inline-flex">
                {[
                  { initials: "YB", bg: "bg-[#0d0d10] text-[#bfd58f]" },
                  { initials: "LB", bg: "bg-[#bfd58f] text-[#0d0d10]" },
                  { initials: "TK", bg: "bg-[#e26a4d] text-white" },
                ].map((av, idx) => (
                  <div
                    key={av.initials}
                    className={`flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#efede8] text-[11px] font-bold shadow-sm ${av.bg} ${
                      idx > 0 ? "-ml-2.5" : ""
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

            <div className="mini-well self-start">
              <div className="figurine-art-violet relative flex h-[138px] w-[114px] flex-col items-center justify-between overflow-hidden rounded-[60px] p-3 text-center">
                <span className="rounded-full bg-white/85 px-2 py-0.5 text-[9px] font-bold text-[#391b72]">
                  OCR Vault
                </span>
                <ShieldCheck className="h-8 w-8 text-white drop-shadow-sm" />
                <span className="rounded-full bg-[#0d0d10]/80 px-2.5 py-0.5 text-[9px] font-semibold text-[#bfd58f]">
                  telc B2 · 237
                </span>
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
                Motivationsschreiben & DIN 5008
              </h3>
              <p className="flex-1 text-[14px] leading-[1.55] text-[#2a2a2d]">
                Grounded strictly in your verified certificates and company specialty. Auto-resolves Frau/Herr salutations and fixes German grammar before export.
              </p>
              <Link
                href="/studio"
                className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.08em] text-[#0d0d10] no-underline hover:gap-3"
              >
                <span>Preview DIN 5008 letter</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </article>

            <article className="feat-card tactile-card flex flex-col gap-4 p-7 transition-transform duration-500 hover:-translate-y-2">
              <div className="feat-icon ic-2">
                <Layers className="h-7 w-7" />
              </div>
              <h3 className="text-[22px] font-bold tracking-[-0.025em] text-[#0d0d10]">
                Lebenslauf, Deckblatt & Arbeitsproben
              </h3>
              <p className="flex-1 text-[14px] leading-[1.55] text-[#2a2a2d]">
                OCR parses your OFPPT diplomas, telc B2 scores, and internships—catching timeline gaps automatically and framing field photos cleanly.
              </p>
              <Link
                href="/studio?tab=arbeitsproben"
                className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.08em] text-[#0d0d10] no-underline hover:gap-3"
              >
                <span>See Arbeitsproben grid</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </article>

            <article className="feat-card tactile-card flex flex-col gap-4 p-7 transition-transform duration-500 hover:-translate-y-2">
              <div className="feat-icon ic-3">
                <Send className="h-7 w-7" />
              </div>
              <h3 className="text-[22px] font-bold tracking-[-0.025em] text-[#0d0d10]">
                &lt; 4.5 MB Bundles & Safe Drip
              </h3>
              <p className="flex-1 text-[14px] leading-[1.55] text-[#2a2a2d]">
                Merges your certificates cleanly under German email limits and schedules staggered 3–8 minute sends directly via your Gmail or Outlook OAuth.
              </p>
              <Link
                href="/design-system"
                className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.08em] text-[#0d0d10] no-underline hover:gap-3"
              >
                <span>Explore UI system</span>
                <ArrowRight className="h-3.5 w-3.5" />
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
                AutoAzubi stays 100% focused on privacy-first local extraction across Arbeitsagentur, Ausbildung.de, AUBI-plus, Azubi.de, and Google Maps. Drop its 11-column Excel export here to personalize 50 applications at once.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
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
                  <span>autoazubi_leads_2026-12-03.xlsx</span>
                </div>
                <span className="rounded-full bg-[#bfd58f] px-2.5 py-0.5 text-[10.5px] font-bold text-[#0d0d10]">
                  11 Columns Mapped
                </span>
              </div>

              <div className="space-y-2.5">
                {SAMPLE_LEADS.map((lead) => (
                  <div
                    key={lead.id}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-white p-3 shadow-xs"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-[13px] font-semibold text-[#0d0d10]">{lead.company}</div>
                      <div className="truncate text-[11.5px] text-[#5c5a54]">
                        {lead.salutation} · {lead.plz} {lead.city}
                      </div>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#bfd58f]/50 px-2.5 py-1 text-[10.5px] font-semibold text-[#354b19]">
                      <FileCheck2 className="h-3 w-3" /> Ready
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
              <div className="eyebrow mb-3">Pricing · Transparent EU Tiers</div>
              <h2 className="text-[clamp(28px,3.6vw,46px)] font-bold tracking-[-0.03em] text-[#0d0d10]">
                Start free. Scale when ready.
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                name: "Free Starter",
                price: "€0",
                period: "3 complete packets",
                highlight: false,
                items: [
                  "Certificate OCR & timeline check",
                  "3 tailored DIN 5008 PDF bundles",
                  "Grammar audit & Arbeitsproben layout",
                ],
              },
              {
                name: "Azubi Pro",
                price: "€15",
                period: "/ month · up to 75 packets",
                highlight: true,
                items: [
                  "AutoAzubi .xlsx batch importer",
                  "< 4.5 MB PDF compression engine",
                  "Gmail / M365 staggered drip sender",
                ],
              },
              {
                name: "Coach & Bildungsträger",
                price: "€69",
                period: "/ month · 10 candidate seats",
                highlight: false,
                items: [
                  "400 tailored packets / month",
                  "Advisor approval queue & audit log",
                  "Shared templates & GDPR purge",
                ],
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
                      Most Popular
                    </span>
                  )}
                </div>
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="text-[40px] font-extrabold tracking-[-0.04em]">{tier.price}</span>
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
                  Open Sample Studio
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* ============ SECTION 5: OBSIDIAN CTA ============ */}
        <section className="cta-section mx-auto max-w-[1320px] px-5 pt-6 pb-20 md:px-10 md:pb-28">
          <div className="cta-obsidian grid grid-cols-1 items-center gap-10 p-9 md:grid-cols-[1.5fr_1fr] md:p-16">
            <h2 className="relative z-10 text-[clamp(32px,4.2vw,58px)] font-extrabold leading-[1.03] tracking-[-0.035em]">
              {t.ctaLine1}
              <br />
              <em className="cta-gradient-em">{t.ctaEm}</em>.
            </h2>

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
            <div>
              <strong className="text-[#0d0d10]">BewerbFlow</strong> · Separate SaaS Architecture Prototype · EU GDPR
            </div>
            <div className="flex items-center gap-5">
              <Link href="/studio" className="text-[#2a2a2d] hover:text-[#0d0d10]">
                DIN 5008 Studio
              </Link>
              <Link href="/design-system" className="text-[#2a2a2d] hover:text-[#0d0d10]">
                Design System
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
                <div className="eyebrow mb-1.5">Youssef Boudada · 10-Page PDF Audit</div>
                <h3 className="text-[22px] font-bold tracking-[-0.02em] text-[#0d0d10]">
                  6 Automatic Fixes Applied by BewerbFlow
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAuditModal(false)}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#dad6c9] bg-white text-[#0d0d10]"
                aria-label="Close audit modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-3">
              {AUDIT_FIXES.map((fix) => (
                <div key={fix.id} className="rounded-2xl bg-white p-4 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11.5px] font-bold text-[#0d0d10]">{fix.page}</span>
                    <span className="rounded-full bg-[#bfd58f]/60 px-2.5 py-0.5 text-[10px] font-bold text-[#354b19]">
                      {fix.category}
                    </span>
                  </div>
                  <div className="mt-2 grid grid-cols-1 gap-2 text-[12px] md:grid-cols-2">
                    <div className="rounded-xl bg-amber-50 p-2.5 text-amber-950">
                      <div className="text-[9.5px] font-bold uppercase tracking-wider opacity-70">Before</div>
                      <div className="mt-0.5">{fix.before}</div>
                    </div>
                    <div className="rounded-xl bg-[#eef4df] p-2.5 text-[#22320e]">
                      <div className="text-[9.5px] font-bold uppercase tracking-wider opacity-70">After</div>
                      <div className="mt-0.5 font-medium">{fix.after}</div>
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
                Close
              </button>
              <Link
                href="/studio"
                className="obsidian-pill inline-flex items-center gap-2 px-6 py-2.5 text-[13px] font-semibold no-underline"
              >
                <span>Open Interactive DIN 5008 Studio</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </MotionChoreographer>
  );
}
