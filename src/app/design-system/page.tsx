"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, FileText, Layers, Send, Sparkles } from "lucide-react";
import { Navbar } from "@/components/landing/Navbar";

const COLOR_TOKENS = [
  { name: "--bg Canvas", hex: "#efede8", textDark: true, role: "Warm architectural paper background" },
  { name: "--bg-2 Secondary", hex: "#e5e2da", textDark: true, role: "Recessed bento wells & certificate trays" },
  { name: "--surface", hex: "#ffffff", textDark: true, role: "Elevated cards & A4 DIN 5008 sheet" },
  { name: "--ink / --pill", hex: "#0d0d10", textDark: false, role: "Headlines, obsidian pill CTAs, dark band" },
  { name: "--green Sage", hex: "#bfd58f", textDark: true, role: "Verification badges, status pills & dot" },
  { name: "--green-dark", hex: "#5c7838", textDark: false, role: "Badge typography & credential checkmarks" },
  { name: "--line", hex: "#dad6c9", textDark: true, role: "Hairline rules & DIN 5008 divider strokes" },
  { name: "--mute", hex: "#8a8780", textDark: false, role: "Eyebrow section kickers & metadata labels" },
];

export default function DesignSystemPage() {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const copyColor = (hex: string) => {
    setCopiedHex(hex);
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(hex).catch(() => {});
    }
    setTimeout(() => setCopiedHex(null), 1200);
  };

  return (
    <>
      <Navbar activePath="/design-system" />

      <main className="relative z-10 mx-auto max-w-[1320px] px-5 pt-28 pb-24 md:px-10 md:pt-32">
        <header className="mb-12 border-b border-[#dad6c9] pb-8">
          <div className="eyebrow mb-3">Design Language · Bold-Modern Edition</div>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <h1 className="text-[clamp(34px,5vw,64px)] font-extrabold leading-[1.02] tracking-[-0.04em] text-[#0d0d10]">
                BewerbFlow UI System
              </h1>
              <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#2a2a2d]">
                Translated directly from our tactile warm-stone &amp; obsidian-pill GSAP landing architecture: subtle paper grain, multi-layered organic shadows, sage readiness indicators, and crisp DIN 5008 A4 clarity.
              </p>
            </div>
            <Link
              href="/studio"
              className="obsidian-pill inline-flex items-center gap-2 px-6 py-3 text-[13.5px] font-semibold no-underline"
            >
              <span>Inspect in Studio</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </header>

        {/* Color Tokens */}
        <section className="mb-14">
          <h2 className="mb-5 text-[22px] font-bold tracking-[-0.025em] text-[#0d0d10]">
            Color Tokens (Click to copy Hex)
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {COLOR_TOKENS.map((tok) => (
              <button
                key={tok.name}
                type="button"
                onClick={() => copyColor(tok.hex)}
                className="tactile-card cursor-pointer overflow-hidden border border-[#dad6c9]/60 p-0 text-left transition-transform hover:-translate-y-1"
              >
                <div
                  className="flex h-24 items-end justify-between p-4"
                  style={{ backgroundColor: tok.hex }}
                >
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      tok.textDark ? "bg-black/10 text-[#0d0d10]" : "bg-white/15 text-white"
                    }`}
                  >
                    {copiedHex === tok.hex ? "Copied!" : tok.hex}
                  </span>
                </div>
                <div className="p-4">
                  <div className="text-[14px] font-bold text-[#0d0d10]">{tok.name}</div>
                  <div className="mt-1 text-[12px] text-[#5c5a54]">{tok.role}</div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Primitives & Tactile Surfaces */}
        <section className="mb-14 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="tactile-card p-7">
            <div className="eyebrow mb-3">Buttons, Pills &amp; Tactile Gems</div>
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <button type="button" className="obsidian-pill cursor-pointer px-6 py-3 text-[13.5px] font-semibold">
                Obsidian Primary Pill
              </button>
              <span className="idea-pill !py-1.5 !pl-4 !pr-2">
                <span className="text-[12.5px] font-semibold text-[#0d0d10]">DIN 5008 Ready</span>
                <span className="leaf !h-8 !w-8 text-white">
                  <Check className="h-4 w-4 stroke-[2.8]" />
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#dad6c9] bg-[#f7f5f0] px-3.5 py-1.5 text-[12px] font-semibold text-[#2a2a2d]">
                <Sparkles className="h-3.5 w-3.5 text-[#5c7838]" /> AutoAzubi Compatible
              </span>
            </div>

            <div className="mt-8 flex items-center gap-5">
              <div className="feat-icon ic-1">
                <FileText className="h-6 w-6" />
              </div>
              <div className="feat-icon ic-2">
                <Layers className="h-6 w-6" />
              </div>
              <div className="feat-icon ic-3">
                <Send className="h-6 w-6" />
              </div>
              <p className="text-[13px] leading-snug text-[#5c5a54]">
                Glossy warm radial feature emblems with top white specular lip and dark bottom rim depth.
              </p>
            </div>
          </div>

          <div className="tactile-card p-7">
            <div className="eyebrow mb-3">Typography &amp; Motion Rules</div>
            <div className="space-y-4">
              <div className="border-b border-[#dad6c9] pb-3">
                <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8a8780]">
                  Display Headline · Inter 800 · -0.045em
                </div>
                <div className="mt-1 text-[34px] font-extrabold leading-none tracking-[-0.045em] text-[#0d0d10]">
                  Turn Every Lead Into Hired Results
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-[12.5px] text-[#2a2a2d]">
                <div className="rounded-2xl bg-[#f7f5f0] p-3.5">
                  <div className="font-bold text-[#0d0d10]">Marketing Canvas</div>
                  <p className="mt-1">
                    GSAP staggered word masks, `back.out(1.6)` pill springs, and subtle hover parallax.
                  </p>
                </div>
                <div className="rounded-2xl bg-[#f7f5f0] p-3.5">
                  <div className="font-bold text-[#0d0d10]">Studio Ergonomics</div>
                  <p className="mt-1">
                    Zero idle bobbing in the editor; `prefers-reduced-motion` disables choreography globally.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
