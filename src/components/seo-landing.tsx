"use client";

import { QrStudio } from "./qr-studio";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import { useI18n } from "./providers";

export function SeoLanding({
  slug,
  title,
  blurb,
  faqs,
  type,
}: {
  slug: string;
  title: string;
  blurb: string;
  faqs: { q: string; a: string }[];
  type: string;
}) {
  const { t } = useI18n();
  return (
    <>
      <SiteHeader />
      <main className="shell" style={{ paddingBottom: 48 }}>
        <h1 className="display" style={{ fontSize: 48, marginBottom: 8 }}>{title}</h1>
        <p className="muted" style={{ maxWidth: 680 }}>{blurb}</p>
        <div style={{ marginTop: 22 }}>
          <QrStudio initialType={type} />
        </div>
        <h2 style={{ marginTop: 36 }}>{t.seo.faq}</h2>
        <div style={{ display: "grid", gap: 12 }}>
          {faqs.map((faq) => (
            <details key={faq.q} className="card" style={{ padding: 16 }}>
              <summary style={{ cursor: "pointer", fontWeight: 600 }}>{faq.q}</summary>
              <p className="muted">{faq.a}</p>
            </details>
          ))}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
