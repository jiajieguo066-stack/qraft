"use client";

import Link from "next/link";
import { brand } from "@/config/brand";
import { artTemplates } from "@/lib/qr/style";
import { QrStudio } from "./qr-studio";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import { useI18n } from "./providers";

export function HomePage({ initialType }: { initialType?: string }) {
  const { t } = useI18n();
  return (
    <>
      <SiteHeader />
      <main className="shell" style={{ paddingBottom: 40 }}>
        <section style={{ padding: "36px 0 24px", display: "grid", gridTemplateColumns: "1.15fr 0.85fr", gap: 24, alignItems: "end" }}>
          <div>
            <div className="label" style={{ color: "var(--accent)" }}>{t.hero.eyebrow}</div>
            <h1 className="display" style={{ fontSize: "clamp(42px, 6vw, 74px)", lineHeight: 0.94, margin: "8px 0 16px" }}>
              {t.hero.title}
            </h1>
            <p className="muted" style={{ fontSize: 18, lineHeight: 1.6, maxWidth: 620 }}>{t.hero.subtitle}</p>
            <div style={{ display: "flex", gap: 10, marginTop: 18, flexWrap: "wrap" }}>
              <a href="#studio" className="btn btn-accent">{t.hero.ctaPrimary}</a>
              <Link href="/pricing" className="btn btn-ghost">{t.hero.ctaSecondary}</Link>
            </div>
            <div className="muted" style={{ marginTop: 12, fontSize: 13 }}>{t.hero.watermarkFree}</div>
          </div>
          <div className="card" style={{ padding: 18, background: "linear-gradient(160deg,#fff,#ffe7c7)" }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
              {["#ff5a36", "#3b82f6", "#14b8a6", "#f5c542", "#8b7cf6", "#fb7185"].map((color) => (
                <div key={color} style={{ height: 54, borderRadius: 16, background: color }} />
              ))}
            </div>
            <p className="muted" style={{ margin: "12px 0 0", fontSize: 13 }}>Color, logo, art, and a live scan check — all in one bright studio.</p>
          </div>
        </section>

        <QrStudio initialType={initialType} />

        <section id="gallery" style={{ marginTop: 56 }}>
          <h2 className="display" style={{ fontSize: 40, marginBottom: 8 }}>{t.gallery.title}</h2>
          <p className="muted">{t.gallery.subtitle}</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 12, marginTop: 18 }}>
            {artTemplates.map((tpl) => (
              <a key={tpl.id} href="#studio" className="card" style={{ padding: 12 }}>
                <div style={{ height: 110, borderRadius: 18, background: tpl.preview, marginBottom: 10 }} />
                <strong>{tpl.title}</strong>
              </a>
            ))}
          </div>
        </section>

        <section style={{ marginTop: 56 }}>
          <h2 className="display" style={{ fontSize: 40, marginBottom: 8 }}>{t.beforeAfter.title}</h2>
          <p className="muted" style={{ maxWidth: 640 }}>{t.beforeAfter.body}</p>
          <div className="grid-2" style={{ marginTop: 20 }}>
            <div className="card" style={{ padding: 24 }}>
              <div className="label">{t.beforeAfter.before}</div>
              <div style={{ height: 220, display: "grid", placeItems: "center", background: "#f4f6fb", borderRadius: 18 }}>
                <div style={{ width: 120, height: 120, background: "repeating-linear-gradient(90deg,#1d2433 0 8px,#fff 8px 16px)" }} />
              </div>
            </div>
            <div className="card" style={{ padding: 24 }}>
              <div className="label">{t.beforeAfter.after}</div>
              <div className="stage" style={{ minHeight: 220 }}>
                <div style={{ width: 148, height: 148, borderRadius: 28, background: "linear-gradient(135deg,#fff,#ffb703 45%,#ff5a36)", display: "grid", placeItems: "center", color: "white", fontWeight: 800 }}>
                  SCAN ME
                </div>
              </div>
            </div>
          </div>
        </section>

        <section style={{ marginTop: 56 }}>
          <h2 className="display" style={{ fontSize: 40 }}>{t.trust.title}</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14, marginTop: 18 }}>
            {t.trust.items.map((item, index) => (
              <div key={item.title} className="card" style={{ padding: 18, borderTop: `4px solid ${["#ff5a36", "#3b82f6", "#14b8a6", "#f5c542"][index]}` }}>
                <strong>{item.title}</strong>
                <p className="muted" style={{ lineHeight: 1.55 }}>{item.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="card" style={{ marginTop: 56, padding: 28, display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap", alignItems: "center", background: "linear-gradient(135deg,#fff,#ffe8cc)" }}>
          <div>
            <h2 className="display" style={{ fontSize: 32, margin: 0 }}>Open the {brand.name} workspace</h2>
            <p className="muted">Demo data, scan analytics, hosted menus, and API credits are ready on first boot.</p>
          </div>
          <Link href="/login" className="btn btn-accent">{t.nav.demo}</Link>
        </section>
      </main>
      <SiteFooter />
      <style>{`@media (max-width: 900px){ section[style*="1.15fr"]{ grid-template-columns: 1fr !important; } }`}</style>
    </>
  );
}
