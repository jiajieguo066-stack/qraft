"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { brand, type Currency, type Locale } from "@/config/brand";
import { getDictionary, resolveLocale, type Dictionary } from "@/lib/i18n";

type Ctx = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  t: Dictionary;
  timezone: string;
};

const LocaleContext = createContext<Ctx | null>(null);

export function Providers({
  children,
  initialLocale,
}: {
  children: React.ReactNode;
  initialLocale: Locale;
}) {
  const pathLocale = typeof window !== "undefined" ? window.location.pathname.split("/").filter(Boolean)[0] : "";
  const [locale, setLocaleState] = useState<Locale>(
    brand.locales.includes(pathLocale as Locale) ? (pathLocale as Locale) : initialLocale,
  );
  const [currency, setCurrencyState] = useState<Currency>("USD");
  const [timezone, setTimezone] = useState("UTC");

  useEffect(() => {
    const pathCode = window.location.pathname.split("/").filter(Boolean)[0];
    const storedLocale = brand.locales.includes(pathCode as Locale)
      ? (pathCode as Locale)
      : resolveLocale(localStorage.getItem("qraft_lang") || initialLocale);
    const storedCurrency = (localStorage.getItem("qraft_currency") as Currency) || "USD";
    setLocaleState(storedLocale);
    if (brand.currencies.includes(storedCurrency)) setCurrencyState(storedCurrency);
    setTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC");
  }, [initialLocale]);

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    localStorage.setItem("qraft_lang", next);
    document.cookie = `qraft_lang=${next}; path=/; max-age=31536000`;
  };

  const setCurrency = (next: Currency) => {
    setCurrencyState(next);
    localStorage.setItem("qraft_currency", next);
    document.cookie = `qraft_currency=${next}; path=/; max-age=31536000`;
  };

  const value = useMemo(
    () => ({ locale, setLocale, currency, setCurrency, t: getDictionary(locale), timezone }),
    [locale, currency, timezone],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useI18n must be used within Providers");
  return ctx;
}
