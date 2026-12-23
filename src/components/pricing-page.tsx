"use client";

import { useState } from "react";
import { brand, formatMoney, type Currency } from "@/config/brand";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import { useI18n } from "./providers";

export function PricingPage() {
  const { t, currency, setCurrency, locale } = useI18n();
  const [interval, setInterval] = useState<"month" | "year">("year");
  const [taxId, setTaxId] = useState("");
  const [message, setMessage] = useState("");

  const checkout = async (kind: "premium_month" | "premium_year" | "credits", credits?: number) => {
    const res = await fetch("/api/billing/checkout", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ kind, credits, currency, taxId }),
    });
    const data = await res.json();
    if (data.url) window.location.href = data.url;
    else setMessage(data.error || "Sign in to upgrade, or open the demo workspace.");
  };

  return (
    <>
      <SiteHeader />
      <main className="shell" style={{ paddingBottom: 48 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap", alignItems: "end" }}>
          <div>
            <h1 className="display" style={{ fontSize: 52, marginBottom: 8 }}>{t.pricing.title}</h1>
            <p className="muted" style={{ maxWidth: 640 }}>{t.pricing.subtitle}</p>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {brand.currencies.map((code) => (
              <button key={code} className={`chip ${currency === code ? "active" : ""}`} onClick={() => setCurrency(code as Currency)}>{code}</button>
            ))}
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16, marginTop: 28 }}>
          <PlanCard title={t.pricing.free} price={formatMoney(0, currency, locale)} body={`3 QR codes, 3 Smart Links, 3 Barcodes, 2 free workspaces. Static codes never expire.`} />
          <PlanCard title={t.pricing.trial} price="7 days" body="No upfront charge. Starts only when you create the first dynamic QR code or Smart Link." />
          <div className="card" style={{ padding: 22 }}>
            <div className="label">{t.pricing.premium}</div>
            <div style={{ display: "flex", gap: 8, margin: "10px 0" }}>
              <button className={`chip ${interval === "month" ? "active" : ""}`} onClick={() => setInterval("month")}>{t.pricing.monthly}</button>
              <button className={`chip ${interval === "year" ? "active" : ""}`} onClick={() => setInterval("year")}>{t.pricing.yearly}</button>
            </div>
            <div className="display" style={{ fontSize: 40 }}>
              {formatMoney(interval === "year" ? brand.pricing.premiumYearlyUsd : brand.pricing.premiumMonthlyUsd, currency, locale)}
              <span className="muted" style={{ fontSize: 16 }}>/{interval === "year" ? "yr" : "mo"}</span>
            </div>
            <p className="muted">Unlimited Custom and Image QR codes, AI Art credits, Smart Links, barcodes, analytics, custom domains, CSV export.</p>
            <label className="label">{t.pricing.taxId}</label>
            <input className="field" value={taxId} onChange={(e) => setTaxId(e.target.value)} placeholder="EU123456789" />
            <p className="muted" style={{ fontSize: 12 }}>{t.pricing.vat}. {brand.vatNote}</p>
            <button className="btn btn-accent" style={{ marginTop: 10 }} onClick={() => checkout(interval === "year" ? "premium_year" : "premium_month")}>
              {t.pricing.checkout}
            </button>
          </div>
        </div>

        <h2 className="display" style={{ fontSize: 36, marginTop: 48 }}>{t.pricing.api}</h2>
        <p className="muted">2 credits Custom QR · 7 Image QR · 12 AI Art QR. New accounts start with 40 free API credits.</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12, marginTop: 16 }}>
          {brand.pricing.apiPacks.map((pack) => (
            <div key={pack.credits} className="card" style={{ padding: 18 }}>
              <strong>{pack.credits.toLocaleString()} credits</strong>
              <div className="display" style={{ fontSize: 28, margin: "8px 0" }}>{formatMoney(pack.usd, currency, locale)}</div>
              <button className="btn btn-ghost" onClick={() => checkout("credits", pack.credits)}>Buy pack</button>
            </div>
          ))}
        </div>
        {message && <p style={{ marginTop: 16 }}>{message}</p>}
      </main>
      <SiteFooter />
    </>
  );
}

function PlanCard({ title, price, body }: { title: string; price: string; body: string }) {
  return (
    <div className="card" style={{ padding: 22 }}>
      <div className="label">{title}</div>
      <div className="display" style={{ fontSize: 40, margin: "8px 0" }}>{price}</div>
      <p className="muted">{body}</p>
    </div>
  );
}
