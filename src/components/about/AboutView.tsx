"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Download,
  FileCheck2,
  Layers,
  Lock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Navbar } from "@/components/landing/Navbar";
import { BrandLogo, BrandMark } from "@/components/ui/BrandLogo";
import { MotionChoreographer } from "@/components/ui/MotionChoreographer";
import { useLanguage } from "@/components/ui/LanguageProvider";

export function AboutView() {
  const { t, dir } = useLanguage();
  const a = t.about;
  const nav = t.nav;
  const isRtl = dir === "rtl";

  return (
    <MotionChoreographer>
      <Navbar activePath="/about" />

      <main className="relative z-10 mx-auto max-w-[1320px] px-4 pt-24 pb-20 sm:px-6 md:px-10 md:pt-32 md:pb-24">
        {/* ============ HERO STATEMENT ============ */}
        <section className="grid grid-cols-1 items-end gap-8 border-b border-[#dad6c9] pb-12 lg:grid-cols-[1.35fr_0.95fr] lg:pb-16">
          <div>
            <div className="eyebrow mb-4">{a.eyebrow}</div>
            <h1 className="headline text-[clamp(34px,5.1vw,68px)] font-extrabold leading-[1.03] tracking-[-0.04em] text-[#0d0d10]">
              {a.titleLine1}
              <br />
              <span className="text-[#5c7838]">{a.titleEm}</span>
            </h1>
            <p className="mt-5 max-w-2xl text-[15.5px] leading-[1.65] text-[#2a2a2d] md:text-[16.5px]">
              {a.subtitle}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/studio"
                className="obsidian-pill inline-flex items-center gap-2 px-6 py-3 text-[13.5px] font-semibold no-underline"
              >
                <span>{a.primaryCta}</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                href="#standards"
                className="inline-flex items-center gap-2 rounded-full border border-[#dad6c9] bg-white/85 px-5 py-3 text-[13.5px] font-semibold text-[#0d0d10] no-underline transition hover:border-[#0d0d10]"
              >
                <span>{a.secondaryCta}</span>
                <ArrowDown className="h-3.5 w-3.5 text-[#5c7838]" />
              </Link>
            </div>
          </div>

          <div className="cta-obsidian relative overflow-hidden p-7 text-[#fafaf7] shadow-2xl md:p-8">
            <div className="relative z-10 space-y-5">
              <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
                <BrandLogo tone="light" size="sm" showBadge subtitle={nav.brandTagline} />
                <span
                  className="inline-flex items-center gap-1 rounded-full bg-[#bfd58f]/20 px-2.5 py-1 text-[10.5px] font-bold text-[#bfd58f]"
                  dir="ltr"
                >
                  <Sparkles className="h-3 w-3" /> DIN 5008
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3" dir="ltr">
                {a.metrics.map((metric) => (
                  <div
                    key={metric.value}
                    className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5"
                  >
                    <div className="text-[20px] font-extrabold tracking-[-0.03em] text-[#bfd58f]">
                      {metric.value}
                    </div>
                    <div className="mt-1 text-[11.5px] leading-snug text-white/75">
                      {metric.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ============ PROBLEM VS ENGINE CONTRAST ============ */}
        <section className="py-12 md:py-16">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <article className="tactile-card flex flex-col justify-between border border-[#dad6c9]/70 p-7 md:p-9">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-amber-100/80 px-3 py-1 text-[11px] font-bold text-amber-900">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  <span>{a.problemEyebrow}</span>
                </div>
                <h2 className="mt-4 text-[24px] font-bold leading-tight tracking-[-0.025em] text-[#0d0d10]">
                  {a.problemTitle}
                </h2>
                <p className="mt-2.5 text-[14px] leading-[1.6] text-[#5c5a54]">
                  {a.problemDesc}
                </p>
              </div>
              <ul className="mt-6 space-y-2.5 border-t border-[#dad6c9] pt-5 text-[13.5px] text-[#2a2a2d]">
                {a.problemPoints.map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-600" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </article>

            <article className="tactile-card flex flex-col justify-between border-2 border-[#bfd58f] p-7 md:p-9">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-[#bfd58f]/65 px-3 py-1 text-[11px] font-bold text-[#22320e]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{a.solutionEyebrow}</span>
                </div>
                <h2 className="mt-4 text-[24px] font-bold leading-tight tracking-[-0.025em] text-[#0d0d10]">
                  {a.solutionTitle}
                </h2>
                <p className="mt-2.5 text-[14px] leading-[1.6] text-[#2a2a2d]">
                  {a.solutionDesc}
                </p>
              </div>
              <ul className="mt-6 space-y-2.5 border-t border-[#dad6c9] pt-5 text-[13.5px] text-[#0d0d10]">
                {a.solutionPoints.map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5 font-medium">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#5c7838]" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </section>

        {/* ============ 3 CORE ENGINEERING PILLARS ============ */}
        <section className="py-6 md:py-10">
          <div className="mb-8 max-w-2xl">
            <div className="eyebrow mb-2.5">{a.pillarsEyebrow}</div>
            <h2 className="text-[clamp(26px,3.4vw,42px)] font-bold leading-[1.08] tracking-[-0.03em] text-[#0d0d10]">
              {a.pillarsTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {a.pillars.map((pillar, idx) => {
              const icons = [ShieldCheck, FileCheck2, Layers];
              const tones = ["ic-1", "ic-2", "ic-3"];
              const Icon = icons[idx] || ShieldCheck;
              return (
                <article
                  key={pillar.title}
                  className="feat-card tactile-card flex flex-col gap-4 p-7 transition-transform duration-300 hover:-translate-y-1"
                >
                  <div className={`feat-icon ${tones[idx] || "ic-1"}`}>
                    <Icon className="h-7 w-7" />
                  </div>
                  <h3 className="text-[20px] font-bold tracking-[-0.02em] text-[#0d0d10]">
                    {pillar.title}
                  </h3>
                  <p className="text-[14px] leading-[1.6] text-[#2a2a2d]">{pillar.desc}</p>
                </article>
              );
            })}
          </div>
        </section>

        {/* ============ OBSIDIAN TRUST & PRIVACY ARCHITECTURE ============ */}
        <section className="py-10 md:py-14">
          <div className="cta-obsidian grid grid-cols-1 items-center gap-8 p-8 text-[#fafaf7] lg:grid-cols-[1fr_1.25fr] lg:p-12">
            <div className="relative z-10">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[10.5px] font-bold text-[#bfd58f]">
                <Lock className="h-3 w-3" />
                <span>{a.securityEyebrow}</span>
              </div>
              <h2 className="mt-4 text-[clamp(26px,3.2vw,40px)] font-extrabold leading-[1.08] tracking-[-0.03em]">
                {a.securityTitle}
              </h2>
              <p className="mt-3.5 text-[14.5px] leading-[1.6] text-white/75">{a.securityDesc}</p>
            </div>

            <div className="relative z-10 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {a.securityItems.map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-white/10 bg-white/[0.045] p-5"
                >
                  <div
                    className={`text-[10px] font-bold text-[#bfd58f] ${
                      isRtl ? "" : "uppercase tracking-[0.14em]"
                    }`}
                  >
                    {item.tag}
                  </div>
                  <div className="mt-1.5 text-[15px] font-bold text-white">{item.title}</div>
                  <p className="mt-1.5 text-[12.5px] leading-[1.55] text-white/70">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ============ OPERATING STANDARDS + COMPACT BRAND MARK ============ */}
        <section id="standards" className="py-8 md:py-12">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="eyebrow mb-2.5">{a.standardsEyebrow}</div>
              <h2 className="text-[clamp(26px,3.4vw,42px)] font-bold leading-[1.08] tracking-[-0.03em] text-[#0d0d10]">
                {a.standardsTitle}
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {a.standards.map((std) => (
              <div
                key={std.num}
                className="tactile-card flex items-start gap-4 p-6 transition-transform duration-300 hover:-translate-y-0.5"
              >
                <span
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#0d0d10] text-[12px] font-bold text-[#bfd58f]"
                  dir="ltr"
                >
                  {std.num}
                </span>
                <div>
                  <h3 className="text-[16.5px] font-bold text-[#0d0d10]">{std.title}</h3>
                  <p className="mt-1 text-[13.5px] leading-[1.55] text-[#5c5a54]">{std.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Compact Brand Kit Strip */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-[26px] border border-[#dad6c9] bg-[#f7f5f0] p-6">
            <div className="flex items-center gap-4">
              <BrandMark size={44} surface="obsidian" />
              <div>
                <div className="text-[14.5px] font-bold text-[#0d0d10]">{a.brandTitle}</div>
                <p className="mt-0.5 text-[12.5px] text-[#5c5a54]">{a.brandDesc}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href="/brand/bewerbflow-mark.svg"
                download="bewerbflow-mark.svg"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#dad6c9] bg-white px-4 py-2 text-[12px] font-semibold text-[#0d0d10] no-underline transition hover:border-[#0d0d10]"
              >
                <Download className="h-3.5 w-3.5 text-[#5c7838]" />
                <span>{a.downloadMarkSvg}</span>
              </a>
              <a
                href="/brand/bewerbflow-wordmark.svg"
                download="bewerbflow-wordmark.svg"
                className="obsidian-pill inline-flex items-center gap-1.5 px-4 py-2 text-[12px] font-semibold no-underline"
              >
                <Download className="h-3.5 w-3.5 text-[#bfd58f]" />
                <span>Wordmark SVG</span>
              </a>
            </div>
          </div>
        </section>

        {/* ============ CLOSING CTA ============ */}
        <section className="pt-8 pb-6">
          <div className="cta-obsidian grid grid-cols-1 items-center gap-8 p-8 md:grid-cols-[1.4fr_1fr] md:p-14">
            <div className="relative z-10">
              <BrandLogo tone="light" size="sm" showBadge className="mb-4" />
              <h2 className="text-[clamp(28px,3.8vw,48px)] font-extrabold leading-[1.06] tracking-[-0.03em]">
                {a.ctaTitle1}
                <br />
                <em className="cta-gradient-em">{a.ctaTitleEm}</em>
              </h2>
            </div>
            <div className="relative z-10">
              <p className="mb-5 text-[14.5px] leading-[1.55] text-white/75">{a.ctaDesc}</p>
              <Link
                href="/studio"
                className="cta-btn inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-[13.5px] font-semibold text-[#0d0d10] no-underline shadow-xl transition-transform hover:-translate-y-0.5"
              >
                <span>{a.ctaBtn}</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <footer className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#dad6c9] pt-6 text-[12.5px] text-[#5c5a54]">
            <Link href="/" className="group inline-flex items-center no-underline">
              <BrandLogo size="sm" showBadge subtitle={t.landing.footerLeft} />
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
              <Link href="/about" className="font-semibold text-[#0d0d10]">
                {nav.about}
              </Link>
            </div>
          </footer>
        </section>
      </main>
    </MotionChoreographer>
  );
}
