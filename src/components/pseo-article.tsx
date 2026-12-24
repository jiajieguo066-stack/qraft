import Link from "next/link";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

export function PseoArticle({
  h1,
  intro,
  generator,
  sections,
  faqs,
  related,
  relatedPrefix,
  updatedAt,
  cta,
}: {
  h1: string;
  intro: string;
  generator: React.ReactNode;
  sections: { heading: string; body: string }[];
  faqs: { q: string; a: string }[];
  related: { slug: string; label: string }[];
  relatedPrefix: string;
  updatedAt?: string;
  cta?: string;
}) {
  return (
    <>
      <SiteHeader />
      <main className="shell" style={{ paddingBottom: 48 }}>
        <h1 className="display" style={{ fontSize: 48, marginBottom: 8 }}>{h1}</h1>
        <p className="muted" style={{ maxWidth: 760, lineHeight: 1.7 }}>{intro}</p>
        <div style={{ marginTop: 22 }}>{generator}</div>
        {sections.map((section) => (
          <section key={section.heading} style={{ marginTop: 28, maxWidth: 760 }}>
            <h2>{section.heading}</h2>
            <p className="muted" style={{ lineHeight: 1.7, whiteSpace: "pre-wrap" }}>{section.body}</p>
          </section>
        ))}
        <h2 style={{ marginTop: 36 }}>Frequently asked questions</h2>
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
                <Link key={item.slug} href={`${relatedPrefix}/${item.slug}`} className="chip">{item.label}</Link>
              ))}
            </div>
          </section>
        )}
        {cta && <p style={{ marginTop: 24 }}>{cta}</p>}
        {updatedAt && <p className="muted" style={{ marginTop: 24, fontSize: 13 }}>Last updated {updatedAt}</p>}
      </main>
      <SiteFooter />
    </>
  );
}
