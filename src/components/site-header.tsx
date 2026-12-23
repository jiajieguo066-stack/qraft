"use client";

import Link from "next/link";
import { brand, localeLabels } from "@/config/brand";
import { useI18n } from "./providers";

export function SiteHeader() {
  const { t, locale, setLocale } = useI18n();
  return (
    <div className="topbar">
      <header className="shell site-header">
        <Link href="/" className="brand-lockup">
          <span className="brand-mark">Q</span>
          {brand.name}
        </Link>
        <nav className="site-nav">
          <Link href="/#studio">{t.nav.studio}</Link>
          <Link href="/#gallery">{t.nav.templates}</Link>
          <Link href="/pricing">{t.nav.pricing}</Link>
          <Link href="/scanner">{t.nav.scanner}</Link>
          <select
            aria-label={t.common.language}
            className="field"
            value={locale}
            onChange={(e) => setLocale(e.target.value as typeof locale)}
          >
            {brand.locales.map((code) => (
              <option key={code} value={code}>{localeLabels[code]}</option>
            ))}
          </select>
          <Link href="/login" className="btn btn-ghost">{t.nav.login}</Link>
          <Link href="/app" className="btn btn-accent">{t.nav.openApp}</Link>
        </nav>
      </header>
    </div>
  );
}
