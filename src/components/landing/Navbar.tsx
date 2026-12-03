"use client";

import Link from "next/link";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { useLanguage } from "@/components/ui/LanguageProvider";
import { SUPPORTED_LANGS } from "@/lib/i18n/translations";

interface NavbarProps {
  activePath?: "/" | "/studio" | "/vault" | "/tracker" | "/design-system";
}

export function Navbar({ activePath = "/" }: NavbarProps) {
  const { lang, setLang, t } = useLanguage();
  const nav = t.nav;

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
              <span>{nav.features}</span>
              <ChevronDown className="h-3 w-3 transition-transform duration-300 group-hover:rotate-180" />
            </Link>
          </li>
          <li>
            <Link
              href="/#autoazubi"
              className="group inline-flex items-center gap-1 text-[14px] font-medium text-[#2a2a2d] transition-colors hover:text-[#0d0d10]"
            >
              <span>{nav.autoazubi}</span>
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
              {nav.vault}
            </Link>
          </li>
          <li>
            <Link
              href="/studio"
              className={`text-[14px] font-medium transition-colors hover:text-[#0d0d10] ${
                activePath === "/studio" ? "font-semibold text-[#0d0d10] underline underline-offset-4" : "text-[#2a2a2d]"
              }`}
            >
              {nav.studio}
            </Link>
          </li>
          <li>
            <Link
              href="/tracker"
              className={`text-[14px] font-medium transition-colors hover:text-[#0d0d10] ${
                activePath === "/tracker" ? "font-semibold text-[#0d0d10] underline underline-offset-4" : "text-[#2a2a2d]"
              }`}
            >
              {nav.tracker}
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
              {nav.designSystem}
            </Link>
          </li>
          <li>
            <Link
              href="/#pricing"
              className="text-[14px] font-medium text-[#2a2a2d] transition-colors hover:text-[#0d0d10]"
            >
              {nav.pricing}
            </Link>
          </li>
        </ul>

        <div className="flex items-center gap-2.5">
          <div
            className="inline-flex items-center rounded-full border border-[#dad6c9] bg-white/75 p-0.5 shadow-sm"
            role="group"
            aria-label="Language switcher"
            dir="ltr"
          >
            {SUPPORTED_LANGS.map((code) => {
              const active = lang === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  aria-pressed={active}
                  className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                    active
                      ? "bg-[#0d0d10] text-[#fafaf7]"
                      : "text-[#57544d] hover:text-[#0d0d10]"
                  }`}
                >
                  {code.toUpperCase()}
                </button>
              );
            })}
          </div>
          <Link
            href={activePath === "/studio" ? "/design-system" : "/studio"}
            className="obsidian-pill inline-flex items-center gap-1.5 px-5 py-2.5 text-[13.5px] font-medium no-underline md:px-6 md:py-3"
          >
            <span>{activePath === "/studio" ? nav.designSystem : nav.tryStudio}</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </nav>
  );
}
