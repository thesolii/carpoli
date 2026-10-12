"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { localizedValue, translations, type Locale, type TranslationKey } from "@/lib/i18n";

type LanguageContext = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: TranslationKey) => string;
  value: (text: string) => string;
  number: (number: number, minimumDigits?: number) => string;
  currency: (number: number) => string;
};

const Context = createContext<LanguageContext | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, updateLocale] = useState<Locale>("en");
  useEffect(() => {
    try { if (localStorage.getItem("carpoli-language") === "fa") updateLocale("fa"); } catch { /* Use English if storage is unavailable. */ }
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "fa" ? "rtl" : "ltr";
    document.title = translations[locale].title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", translations[locale].description);
  }, [locale]);

  const setLocale = (next: Locale) => {
    updateLocale(next);
    try { localStorage.setItem("carpoli-language", next); } catch { /* The switch still works for this visit. */ }
  };

  return <Context.Provider value={{
    locale, setLocale,
    t: key => translations[locale][key],
    value: text => localizedValue(text, locale),
    number: (value, minimumIntegerDigits = 1) => new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-US", { useGrouping: false, minimumIntegerDigits }).format(value),
    currency: value => new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value),
  }}>{children}</Context.Provider>;
}

export function useLanguage() {
  const context = useContext(Context);
  if (!context) throw new Error("useLanguage requires LanguageProvider");
  return context;
}

export function LanguageSwitch() {
  const { locale, setLocale, t } = useLanguage();
  return <div className="language-switch" role="group" aria-label={t("language")}>
    <button type="button" lang="en" dir="ltr" aria-pressed={locale === "en"} onClick={() => setLocale("en")}>EN</button>
    <button type="button" lang="fa" dir="rtl" aria-pressed={locale === "fa"} onClick={() => setLocale("fa")}>فارسی</button>
  </div>;
}
