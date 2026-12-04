"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Eye, EyeOff, KeyRound, Lock, Mail, ShieldCheck, Sparkles, User } from "lucide-react";
import { Navbar } from "@/components/landing/Navbar";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useAuth } from "@/components/ui/AuthProvider";
import { useLanguage } from "@/components/ui/LanguageProvider";

interface AuthCardProps {
  initialMode?: "login" | "register";
  initialFrom?: string;
  initialError?: string;
}

export function AuthCard({
  initialMode = "login",
  initialFrom = "/studio",
  initialError = "",
}: AuthCardProps) {
  const { t, dir } = useLanguage();
  const { user, loading, googleConfigured, demoEnabled } = useAuth();
  const at = t.auth;
  const isRtl = dir === "rtl";

  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState(initialError ? at.errCancelled : "");

  const destination = initialFrom.startsWith("/") && !initialFrom.startsWith("//") ? initialFrom : "/studio";

  useEffect(() => {
    if (!loading && user) {
      window.location.replace(new URL(destination, window.location.origin).toString());
    }
  }, [loading, user, destination]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg("");
    try {
      const endpoint = mode === "register" ? "/api/auth/register" : "/api/auth/login";
      const payload =
        mode === "register" ? { name, email, password } : { mode: "credentials", email, password };
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.error || "Authentication failed");
        setSubmitting(false);
        return;
      }
      window.location.replace(new URL(destination, window.location.origin).toString());
    } catch {
      setErrorMsg("Network error. Please retry.");
      setSubmitting(false);
    }
  };

  const handleDemoSignIn = async () => {
    setSubmitting(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "demo" }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.error || "Demo login failed");
        setSubmitting(false);
        return;
      }
      window.location.replace(new URL(destination, window.location.origin).toString());
    } catch {
      setErrorMsg("Network error. Please retry.");
      setSubmitting(false);
    }
  };

  return (
    <>
      <Navbar activePath={mode === "register" ? "/register" : "/login"} />

      <main className="relative z-10 mx-auto flex min-h-screen max-w-[1120px] flex-col justify-center px-4 pt-24 pb-10 sm:px-6 md:pt-28">
        <div className="my-auto grid w-full grid-cols-1 items-stretch gap-6 lg:grid-cols-[1.05fr_460px]">
          {/* Editorial Obsidian Showcase Panel (Desktop) */}
          <aside className="cta-obsidian hidden flex-col justify-between p-7 text-[#fafaf7] shadow-2xl lg:flex lg:p-8">
            <div className="relative z-10">
              <BrandLogo tone="light" size="md" showBadge />
              <h2 className="mt-7 text-[clamp(28px,2.8vw,38px)] font-extrabold leading-[1.08] tracking-[-0.035em]">
                {at.panelTitle}
                <br />
                <span className="text-[#bfd58f]">{at.panelTitleEm}</span>
              </h2>
              <p className="mt-3.5 max-w-md text-[14px] leading-[1.6] text-white/75">
                {at.panelDesc}
              </p>

              <ul className="mt-6 space-y-2.5 border-t border-white/10 pt-5 text-[13px] text-white/90">
                {at.panelHighlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#bfd58f]/20 text-[#bfd58f]">
                      <Check className="h-3 w-3" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative z-10 mt-6 flex flex-wrap items-center gap-2 border-t border-white/10 pt-5 text-[11px] font-semibold text-white/65" dir="ltr">
              <span className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1">
                German A4 Pro
              </span>
              <span className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1">
                scrypt + HttpOnly
              </span>
              <span className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-[#bfd58f]">
                EU GDPR Isolated
              </span>
            </div>
          </aside>

          {/* Interactive Auth Card */}
          <div className="tactile-card w-full p-6 sm:p-7">
            <div className="mb-5 flex items-center justify-between gap-3">
              <BrandLogo size="sm" showBadge className="lg:hidden" />
              <span className="eyebrow">{at.eyebrow}</span>
            </div>

            <h1 className="headline text-[26px] font-extrabold leading-tight tracking-[-0.03em] text-[#0d0d10] sm:text-[28px]">
              {mode === "register" ? at.registerTitle : at.loginTitle}
            </h1>
            <p className="mt-2 text-[13.5px] leading-relaxed text-[#5c5a54]">
              {mode === "register" ? at.registerSubtitle : at.loginSubtitle}
            </p>

            {/* Segmented mode switch */}
            <div className="mt-5 grid grid-cols-2 rounded-full border border-[#dad6c9] bg-[#f7f5f0] p-1">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setErrorMsg("");
                }}
                className={`cursor-pointer rounded-full py-2 text-[12.5px] font-semibold transition ${
                  mode === "login" ? "bg-[#0d0d10] text-white" : "text-[#5c5a54] hover:text-[#0d0d10]"
                }`}
              >
                {at.tabLogin}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setErrorMsg("");
                }}
                className={`cursor-pointer rounded-full py-2 text-[12.5px] font-semibold transition ${
                  mode === "register" ? "bg-[#0d0d10] text-white" : "text-[#5c5a54] hover:text-[#0d0d10]"
                }`}
              >
                {at.tabRegister}
              </button>
            </div>

            {errorMsg && (
              <div className="mt-4 rounded-2xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-[12.5px] font-medium text-red-900">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
              {mode === "register" && (
                <label className="flex flex-col gap-1 text-[12px] font-semibold text-[#2a2a2d]">
                  <span>{at.fullNameLabel}</span>
                  <div className="relative">
                    <User className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-[#8a8780]" />
                    <input
                      type="text"
                      required
                      minLength={2}
                      placeholder={at.fullNamePlaceholder}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full rounded-xl border border-[#dad6c9] bg-[#f7f5f0] py-2.5 pe-3 ps-9 text-[13.5px] font-normal text-[#0d0d10] outline-none transition focus:border-[#0d0d10] focus:bg-white"
                    />
                  </div>
                </label>
              )}

              <label className="flex flex-col gap-1 text-[12px] font-semibold text-[#2a2a2d]">
                <span>{at.emailLabel}</span>
                <div className="relative" dir="ltr">
                  <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#8a8780]" />
                  <input
                    type="email"
                    required
                    placeholder={at.emailPlaceholder}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-[#dad6c9] bg-[#f7f5f0] py-2.5 pr-3 pl-9 text-[13.5px] font-normal text-[#0d0d10] outline-none transition focus:border-[#0d0d10] focus:bg-white"
                  />
                </div>
              </label>

              <label className="flex flex-col gap-1 text-[12px] font-semibold text-[#2a2a2d]">
                <span>{at.passwordLabel}</span>
                <div className="relative" dir="ltr">
                  <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#8a8780]" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={mode === "register" ? 8 : 1}
                    placeholder={at.passwordPlaceholder}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-[#dad6c9] bg-[#f7f5f0] py-2.5 pr-10 pl-9 text-[13.5px] font-normal text-[#0d0d10] outline-none transition focus:border-[#0d0d10] focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? at.hidePassword : at.showPassword}
                    className="absolute top-1/2 right-2.5 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-[#5c5a54] hover:bg-black/5 hover:text-[#0d0d10]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="obsidian-pill mt-2 flex w-full cursor-pointer items-center justify-center gap-2 py-3 text-[13.5px] font-semibold disabled:opacity-60"
              >
                <KeyRound className="h-4 w-4 text-[#bfd58f]" />
                <span>
                  {submitting ? at.submitting : mode === "register" ? at.submitRegister : at.submitLogin}
                </span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </button>
            </form>

            {(demoEnabled || googleConfigured) && (
              <>
                <div className="my-5 flex items-center gap-3 text-[11px] font-semibold text-[#8a8780]">
                  <span className="h-px flex-1 bg-[#dad6c9]" />
                  <span className={isRtl ? "" : "uppercase tracking-wider"}>{at.orDivider}</span>
                  <span className="h-px flex-1 bg-[#dad6c9]" />
                </div>

                <div className="space-y-2.5">
                  {demoEnabled && (
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handleDemoSignIn}
                      className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border border-[#bfd58f] bg-[#eef4df] px-4 py-3 text-start transition hover:bg-[#e5efd0] disabled:opacity-60"
                    >
                      <div>
                        <div className="text-[13px] font-bold text-[#0d0d10]">{at.demoBtn}</div>
                        <div className="text-[11px] text-[#354b19]">{at.demoSub}</div>
                      </div>
                      <Sparkles className="h-4 w-4 shrink-0 text-[#5c7838]" />
                    </button>
                  )}

                  {googleConfigured && (
                    <a
                      href={`/api/auth/google?from=${encodeURIComponent(destination)}`}
                      className="flex w-full items-center justify-center gap-2 rounded-full border border-[#dad6c9] bg-white px-4 py-2.5 text-[13px] font-semibold text-[#0d0d10] no-underline transition hover:border-[#0d0d10]"
                    >
                      <span>{at.googleBtn}</span>
                    </a>
                  )}
                </div>
              </>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[#dad6c9] pt-4 text-[11.5px] text-[#5c5a54]">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-[#5c7838]" />
                <span>{at.securityNote}</span>
              </span>
              <Link
                href={mode === "register" ? "/login" : "/register"}
                className="font-semibold text-[#0d0d10] underline"
              >
                {mode === "register" ? at.switchToLogin : at.switchToRegister}
              </Link>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
