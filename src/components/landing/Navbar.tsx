"use client";

import Link from "next/link";
import { ArrowUpRight, ChevronDown, LogOut, UserCheck } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useAuth } from "@/components/ui/AuthProvider";
import { useLanguage } from "@/components/ui/LanguageProvider";
import { SUPPORTED_LANGS } from "@/lib/i18n/translations";

interface NavbarProps {
  activePath?: "/" | "/studio" | "/vault" | "/tracker" | "/design-system" | "/login" | "/register";
}

export function Navbar({ activePath = "/" }: NavbarProps) {
  const { lang, setLang, t } = useLanguage();
  const { user, loading, logout } = useAuth();
  const nav = t.nav;

  return (
    <nav className="bf-nav no-print px-5 py-4 md:px-10 md:py-5">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4">
        <Link href="/" className="group flex items-center text-[#0d0d10] no-underline">
          <BrandLogo size="sm" subtitle={nav.brandTagline} />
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
          {!loading && user ? (
            <div className="flex items-center gap-1.5 rounded-full border border-[#dad6c9] bg-white/90 py-1 ps-2.5 pe-1.5 shadow-xs">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#bfd58f] text-[10.5px] font-bold text-[#0d0d10]">
                {user.name.trim().slice(0, 1).toUpperCase() || <UserCheck className="h-3 w-3" />}
              </span>
              <span className="hidden max-w-[110px] truncate text-[12px] font-semibold text-[#0d0d10] sm:inline">
                {user.name.split(" ")[0]}
              </span>
              <button
                type="button"
                onClick={() => logout()}
                title={nav.signOut}
                aria-label={nav.signOut}
                className="cursor-pointer rounded-full p-1 text-[#5c5a54] transition hover:bg-[#efede8] hover:text-[#0d0d10]"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="rounded-full border border-[#dad6c9] bg-white/85 px-3.5 py-2 text-[12.5px] font-semibold text-[#0d0d10] no-underline transition hover:border-[#0d0d10]"
            >
              {nav.signIn}
            </Link>
          )}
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
