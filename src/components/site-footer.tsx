"use client";

import Link from "next/link";
import { brand } from "@/config/brand";
import { useI18n } from "./providers";

export function SiteFooter() {
  const { t } = useI18n();
  return (
    <footer className="shell" style={{ padding: "48px 0 32px", display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
      <div>
        <strong>{brand.name}</strong>
        <div className="muted" style={{ marginTop: 6 }}>{brand.tagline}</div>
      </div>
      <div style={{ display: "flex", gap: 16 }}>
        <Link href="/privacy">{t.footer.privacy}</Link>
        <Link href="/terms">{t.footer.terms}</Link>
        <Link href="/pricing">{t.nav.pricing}</Link>
        <Link href="/affiliates">Affiliates</Link>
        <Link href="/agencies">Agencies</Link>
      </div>
      <div className="muted">© {new Date().getFullYear()} {brand.legalName}. {t.footer.rights}</div>
    </footer>
  );
}
