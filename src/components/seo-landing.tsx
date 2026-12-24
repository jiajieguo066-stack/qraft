"use client";

import Link from "next/link";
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
  sections = [],
  related = [],
  updatedAt,
}: {
  slug: string;
  title: string;
  blurb: string;
  faqs: { q: string; a: string }[];
  type: string;
  sections?: { heading: string; body: string }[];
  related?: { slug: string; label: string }[];
  updatedAt?: string;
}) {
  const { t } = useI18n();
  return (
    <>
      <SiteHeader />
      <main className="shell" style={{ paddingBottom: 48 }}>
        <h1 className="display" style={{ fontSize: 48, marginBottom: 8 }}>{title}</h1>
        <p className="muted" style={{ maxWidth: 760, lineHeight: 1.6 }}>{blurb}</p>
        <div style={{ marginTop: 22 }}>
          <QrStudio initialType={type} />
        </div>
        {sections.map((section) => (
          <section key={section.heading} style={{ marginTop: 28, maxWidth: 760 }}>
            <h2>{section.heading}</h2>
            <p className="muted" style={{ lineHeight: 1.7 }}>{section.body}</p>
          </section>
        ))}
        <h2 style={{ marginTop: 36 }}>{t.seo.faq}</h2>
        <div style={{ display: "grid", gap: 12 }}>
          {faqs.map((faq) => (
            <details key={faq.q} className="card" style={{ padding: 16 }}>
              <summary style={{ cursor: "pointer", fontWeight: 600 }}>{faq.q}</summary>
              <p className="muted">{faq.a}</p>
            </details>
          ))}
        </div>
        {related.length > 0 && (
          <section style={{ marginTop: 32 }}>
            <h2>Related generators</h2>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              {related.map((item) => (
                <Link key={item.slug} href={`/qr-code-generator/${item.slug}`} className="chip">{item.label}</Link>
              ))}
            </div>
          </section>
        )}
        {updatedAt && <p className="muted" style={{ marginTop: 24, fontSize: 13 }}>Last updated {updatedAt}</p>}
        <p className="muted" style={{ display: "none" }}>{slug}</p>
      </main>
      <SiteFooter />
    </>
  );
}
