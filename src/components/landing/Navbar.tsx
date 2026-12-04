"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronDown, LogOut, Menu, UserCheck, X } from "lucide-react";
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
  const [menuOpen, setMenuOpen] = useState(false);
  const nav = t.nav;
  const isAuthPage = activePath === "/login" || activePath === "/register";
  const isProtectedRoute = ["/vault", "/studio", "/tracker"].includes(activePath);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <nav className="bf-nav no-print px-4 py-3 md:px-10 md:py-4">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-3">
        <Link href="/" className="group flex min-w-0 items-center text-[#0d0d10] no-underline">
          <BrandLogo size="sm" subtitle={nav.brandTagline} hideSubtitleOnMobile />
        </Link>

        <ul className="hidden items-center gap-6 lg:flex">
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

        <div className="flex items-center gap-2">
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
                  className={`min-h-[28px] cursor-pointer rounded-full px-2 py-1 text-[10.5px] font-semibold transition sm:px-2.5 sm:text-[11px] ${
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
            <>
              <div className="hidden items-center gap-1.5 rounded-full border border-[#dad6c9] bg-white/90 py-1 ps-2.5 pe-1.5 shadow-xs sm:flex">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#bfd58f] text-[10.5px] font-bold text-[#0d0d10]">
                  {user.name.trim().slice(0, 1).toUpperCase() || <UserCheck className="h-3 w-3" />}
                </span>
                <span className="max-w-[100px] truncate text-[12px] font-semibold text-[#0d0d10]">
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
              <Link
                href={activePath === "/studio" ? "/design-system" : "/studio"}
                className="obsidian-pill hidden items-center gap-1.5 px-5 py-2.5 text-[13.5px] font-medium no-underline sm:inline-flex md:px-6 md:py-3"
              >
                <span>{activePath === "/studio" ? nav.designSystem : nav.tryStudio}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </>
          ) : loading && isProtectedRoute ? (
            <Link
              href={activePath === "/studio" ? "/design-system" : "/studio"}
              className="obsidian-pill hidden items-center gap-1.5 px-5 py-2.5 text-[13.5px] font-medium no-underline sm:inline-flex md:px-6 md:py-3"
            >
              <span>{activePath === "/studio" ? nav.designSystem : nav.tryStudio}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          ) : !isAuthPage ? (
            <Link
              href="/login"
              className="obsidian-pill hidden items-center gap-1.5 px-5 py-2.5 text-[13.5px] font-medium no-underline sm:inline-flex md:px-6 md:py-3"
            >
              <span>{nav.signIn}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          ) : null}

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#dad6c9] bg-white/85 text-[#0d0d10] transition hover:border-[#0d0d10] lg:hidden"
          >
            {menuOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
          </button>
        </div>
      </div>

      {/* Calm slide-down mobile & tablet drawer */}
      {menuOpen && (
        <div className="mx-auto mt-3 max-w-[1400px] rounded-2xl border border-[#dad6c9] bg-[#fafaf7] p-4 shadow-lg lg:hidden">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {[
              { href: "/#features", label: nav.features, id: "features" },
              { href: "/#autoazubi", label: nav.autoazubi, id: "autoazubi" },
              { href: "/vault", label: nav.vault, id: "/vault" },
              { href: "/studio", label: nav.studio, id: "/studio" },
              { href: "/tracker", label: nav.tracker, id: "/tracker" },
              { href: "/design-system", label: nav.designSystem, id: "/design-system" },
              { href: "/#pricing", label: nav.pricing, id: "pricing" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className={`flex min-h-[42px] items-center rounded-xl px-3 py-2 text-[13px] font-semibold no-underline transition ${
                  activePath === item.id
                    ? "bg-[#bfd58f]/70 text-[#0d0d10]"
                    : "bg-[#f4f1ec] text-[#2a2a2d] hover:bg-[#e5e2da]"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>

          {(!isAuthPage || (!loading && Boolean(user))) && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#dad6c9] pt-3">
              {!loading && user ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      logout();
                    }}
                    className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border border-[#dad6c9] bg-white px-4 py-2 text-[12.5px] font-semibold text-[#0d0d10]"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>
                      {user.name.split(" ")[0]} · {nav.signOut}
                    </span>
                  </button>
                  <Link
                    href={activePath === "/studio" ? "/design-system" : "/studio"}
                    onClick={() => setMenuOpen(false)}
                    className="obsidian-pill inline-flex min-h-[40px] items-center gap-1.5 px-5 py-2 text-[13px] font-semibold no-underline"
                  >
                    <span>{activePath === "/studio" ? nav.designSystem : nav.tryStudio}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="obsidian-pill inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 px-5 py-2 text-[13px] font-semibold no-underline"
                >
                  <span>{nav.signIn}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
