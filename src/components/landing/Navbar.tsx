"use client";

import Link from "next/link";
import { ArrowUpRight, ChevronDown } from "lucide-react";

interface NavbarProps {
  activePath?: "/" | "/studio" | "/vault" | "/tracker" | "/design-system";
  lang?: "en" | "de";
  onToggleLang?: () => void;
}

export function Navbar({ activePath = "/", lang = "en", onToggleLang }: NavbarProps) {
  const isDe = lang === "de";

  return (
    <nav className="bf-nav no-print px-5 py-4 md:px-10 md:py-5">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4">
        <Link href="/" className="group flex items-center gap-2.5 text-[#0d0d10] no-underline">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0d0d10] text-[#bfd58f] shadow-sm transition-transform duration-300 group-hover:scale-105">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <path d="m9 15 2 2 4-4" />
            </svg>
          </span>
          <span className="text-[21px] font-bold tracking-[-0.03em]">BewerbFlow</span>
        </Link>

        <ul className="hidden items-center gap-7 md:flex">
          <li>
            <Link
              href="/#features"
              className="group inline-flex items-center gap-1 text-[14px] font-medium text-[#2a2a2d] transition-colors hover:text-[#0d0d10]"
            >
              <span>{isDe ? "Funktionen" : "Features"}</span>
              <ChevronDown className="h-3 w-3 transition-transform duration-300 group-hover:rotate-180" />
            </Link>
          </li>
          <li>
            <Link
              href="/#autoazubi"
              className="group inline-flex items-center gap-1 text-[14px] font-medium text-[#2a2a2d] transition-colors hover:text-[#0d0d10]"
            >
              <span>{isDe ? "Mit AutoAzubi" : "With AutoAzubi"}</span>
              <ChevronDown className="h-3 w-3 transition-transform duration-300 group-hover:rotate-180" />
            </Link>
          </li>
          <li>
            <Link
              href="/vault"
              className={`text-[14px] font-medium transition-colors hover:text-[#0d0d10] ${
                activePath === "/vault" ? "font-semibold text-[#0d0d10] underline underline-offset-4" : "text-[#2a2a2d]"
              }`}
            >
              {isDe ? "Tresor & OCR" : "Vault & OCR"}
            </Link>
          </li>
          <li>
            <Link
              href="/studio"
              className={`text-[14px] font-medium transition-colors hover:text-[#0d0d10] ${
                activePath === "/studio" ? "font-semibold text-[#0d0d10] underline underline-offset-4" : "text-[#2a2a2d]"
              }`}
            >
              {isDe ? "DIN 5008 Studio" : "DIN 5008 Studio"}
            </Link>
          </li>
          <li>
            <Link
              href="/tracker"
              className={`text-[14px] font-medium transition-colors hover:text-[#0d0d10] ${
                activePath === "/tracker" ? "font-semibold text-[#0d0d10] underline underline-offset-4" : "text-[#2a2a2d]"
              }`}
            >
              {isDe ? "Stapel & CRM" : "Batch & Tracker"}
            </Link>
          </li>
          <li>
            <Link
              href="/design-system"
              className={`text-[14px] font-medium transition-colors hover:text-[#0d0d10] ${
                activePath === "/design-system"
                  ? "font-semibold text-[#0d0d10] underline underline-offset-4"
                  : "text-[#2a2a2d]"
              }`}
            >
              {isDe ? "Design-System" : "Design System"}
            </Link>
          </li>
          <li>
            <Link
              href="/#pricing"
              className="text-[14px] font-medium text-[#2a2a2d] transition-colors hover:text-[#0d0d10]"
            >
              {isDe ? "Preise" : "Pricing"}
            </Link>
          </li>
        </ul>

        <div className="flex items-center gap-2.5">
          {onToggleLang && (
            <button
              type="button"
              onClick={onToggleLang}
              className="cursor-pointer rounded-full border border-[#dad6c9] bg-white/70 px-3 py-1.5 text-[12px] font-semibold tracking-wide text-[#2a2a2d] transition hover:border-[#0d0d10] hover:text-[#0d0d10]"
              aria-label="Toggle language"
            >
              {lang.toUpperCase()}
            </button>
          )}
          <Link
            href={activePath === "/studio" ? "/design-system" : "/studio"}
            className="obsidian-pill inline-flex items-center gap-1.5 px-5 py-2.5 text-[13.5px] font-medium no-underline md:px-6 md:py-3"
          >
            <span>{activePath === "/studio" ? (isDe ? "Design-System" : "Design System") : isDe ? "Studio testen" : "Try Studio"}</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </nav>
  );
}
