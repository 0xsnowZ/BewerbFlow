"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { AppLang, SUPPORTED_LANGS, TRANSLATIONS } from "@/lib/i18n/translations";

interface LanguageContextValue {
  lang: AppLang;
  dir: "ltr" | "rtl";
  setLang: (next: AppLang) => void;
  t: (typeof TRANSLATIONS)[AppLang];
}

const STORAGE_KEY = "bewerbflow_lang";

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  dir: "ltr",
  setLang: () => {},
  t: TRANSLATIONS.en,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<AppLang>("en");

  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY) as AppLang | null;
        if (saved && SUPPORTED_LANGS.includes(saved)) {
          setLangState(saved);
          return;
        }
        const navLang = (navigator.language || "").toLowerCase();
        if (navLang.startsWith("ar")) setLangState("ar");
        else if (navLang.startsWith("de")) setLangState("de");
      } catch {
        // Ignore storage errors
      }
    });
    return () => cancelAnimationFrame(rafId);
  }, []);

  useEffect(() => {
    const dir = lang === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang]);

  const setLang = (next: AppLang) => {
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  };

  const dir = lang === "ar" ? "rtl" : "ltr";
  const t = TRANSLATIONS[lang];

  return (
    <LanguageContext.Provider value={{ lang, dir, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
