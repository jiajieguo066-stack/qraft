"use client";

import { useEffect, useState } from "react";
import { brand, formatMoney, type Currency } from "@/config/brand";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import { useI18n } from "./providers";
import { track } from "@/lib/analytics";

export function PricingPage() {
  const { t, currency, setCurrency, locale } = useI18n();
  const [interval, setInterval] = useState<"month" | "year">("year");
  const [taxId, setTaxId] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    track("pricing_viewed", { billing_toggle: interval === "year" ? "yearly" : "monthly" });
  }, [interval]);

  const checkout = async (kind: string, credits?: number) => {
    const res = await fetch("/api/billing/checkout", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ kind, credits, currency, taxId }),
    });
    const data = await res.json();
    if (data.url) window.location.href = data.url;
    else setMessage(data.error || "Sign in to upgrade, or open the demo workspace.");
  };

  const proPrice = interval === "year" ? brand.pricing.proYearlyUsd : brand.pricing.proMonthlyUsd;
  const businessPrice = interval === "year" ? brand.pricing.businessYearlyUsd : brand.pricing.businessMonthlyUsd;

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

        <div style={{ display: "flex", gap: 8, marginTop: 18 }}>
          <button className={`chip ${interval === "month" ? "active" : ""}`} onClick={() => setInterval("month")}>{t.pricing.monthly}</button>
          <button className={`chip ${interval === "year" ? "active" : ""}`} onClick={() => setInterval("year")}>{t.pricing.yearly}</button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16, marginTop: 28 }}>
          <PlanCard title={t.pricing.free} price={formatMoney(0, currency, locale)} body="Static QR codes and barcodes. Free workspace limits apply to saved dynamic assets. Static codes never expire." />
          <PlanCard title={t.pricing.trial} price="7 days" body="No credit card. Starts only when you create the first dynamic QR code or Smart Link." />
          <PaidCard
            title={t.pricing.pro}
            price={formatMoney(proPrice, currency, locale)}
            interval={interval}
            body="Unlimited dynamic QR codes, Smart Links, barcodes, analytics, custom domains, and CSV export."
            taxId={taxId}
            setTaxId={setTaxId}
            vat={`${t.pricing.vat}. ${brand.vatNote}`}
            taxLabel={t.pricing.taxId}
            checkoutLabel={t.pricing.checkout}
            onCheckout={() => checkout(interval === "year" ? "pro_year" : "pro_month")}
          />
          <PaidCard
            title={t.pricing.business}
            price={formatMoney(businessPrice, currency, locale)}
            interval={interval}
            body="Everything in Pro, plus higher API credit grants, team workspaces, and priority support."
            taxId={taxId}
            setTaxId={setTaxId}
            vat={`${t.pricing.vat}. ${brand.vatNote}`}
            taxLabel={t.pricing.taxId}
            checkoutLabel={t.pricing.checkout}
            onCheckout={() => checkout(interval === "year" ? "business_year" : "business_month")}
          />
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

function PaidCard({
  title,
  price,
  interval,
  body,
  taxId,
  setTaxId,
  vat,
  taxLabel,
  checkoutLabel,
  onCheckout,
}: {
  title: string;
  price: string;
  interval: "month" | "year";
  body: string;
  taxId: string;
  setTaxId: (value: string) => void;
  vat: string;
  taxLabel: string;
  checkoutLabel: string;
  onCheckout: () => void;
}) {
  return (
    <div className="card" style={{ padding: 22 }}>
      <div className="label">{title}</div>
      <div className="display" style={{ fontSize: 40, margin: "8px 0" }}>
        {price}
        <span className="muted" style={{ fontSize: 16 }}>/{interval === "year" ? "yr" : "mo"}</span>
      </div>
      <p className="muted">{body}</p>
      <label className="label">{taxLabel}</label>
      <input className="field" value={taxId} onChange={(e) => setTaxId(e.target.value)} placeholder="EU123456789" />
      <p className="muted" style={{ fontSize: 12 }}>{vat}</p>
      <button className="btn btn-accent" style={{ marginTop: 10 }} onClick={onCheckout}>
        {checkoutLabel}
      </button>
    </div>
  );
}
