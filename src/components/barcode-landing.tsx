"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import JsBarcode from "jsbarcode";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import type { BarcodeFormat } from "@/config/brand";
import { track } from "@/lib/analytics";

const jsbarcodeFormat: Record<string, string> = {
  CODE128: "CODE128",
  EAN13: "EAN13",
  EAN8: "EAN8",
  UPC: "UPC",
  CODE39: "CODE39",
  ITF14: "ITF14",
  MSI: "MSI",
  pharmacode: "pharmacode",
  codabar: "codabar",
  CODE128B: "CODE128B",
};

export function BarcodeLanding({
  title,
  blurb,
  faqs,
  sections,
  format,
  defaultValue,
  related,
  updatedAt,
}: {
  title: string;
  blurb: string;
  faqs: { q: string; a: string }[];
  sections: { heading: string; body: string }[];
  format: BarcodeFormat;
  defaultValue: string;
  related: { slug: string; label: string }[];
  updatedAt: string;
}) {
  const [value, setValue] = useState(defaultValue);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      JsBarcode("#pseo-barcode", value, {
        format: jsbarcodeFormat[format] || "CODE128",
        displayValue: true,
        margin: 12,
        background: "#ffffff",
        lineColor: "#111111",
      });
      setError("");
      track("tool_completed", { tool_name: "barcode_generator", duration_ms: 0 });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to render barcode");
      track("tool_failed", { tool_name: "barcode_generator", error_code: "render_failed" });
    }
  }, [format, value]);

  return (
    <>
      <SiteHeader />
      <main className="shell" style={{ paddingBottom: 48 }}>
        <h1 className="display" style={{ fontSize: 48, marginBottom: 8 }}>{title}</h1>
        <p className="muted" style={{ maxWidth: 760, lineHeight: 1.6 }}>{blurb}</p>
        <div className="card" style={{ padding: 18, marginTop: 22, maxWidth: 640 }}>
          <label className="label">Value</label>
          <input
            className="field"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              track("tool_started", { tool_name: "barcode_generator", input_type: format });
            }}
          />
          <div style={{ marginTop: 16, background: "#fff", padding: 12, borderRadius: 12 }}>
            <svg id="pseo-barcode" />
          </div>
          {error && <p style={{ color: "var(--accent)" }}>{error}</p>}
        </div>
        {sections.map((section) => (
          <section key={section.heading} style={{ marginTop: 28, maxWidth: 760 }}>
            <h2>{section.heading}</h2>
            <p className="muted" style={{ lineHeight: 1.7 }}>{section.body}</p>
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
        <section style={{ marginTop: 32 }}>
          <h2>Related barcode formats</h2>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {related.map((item) => (
              <Link key={item.slug} href={`/barcode-generator/${item.slug}`} className="chip">{item.label}</Link>
            ))}
          </div>
        </section>
        <p className="muted" style={{ marginTop: 24, fontSize: 13 }}>Last updated {updatedAt}</p>
      </main>
      <SiteFooter />
    </>
  );
}
