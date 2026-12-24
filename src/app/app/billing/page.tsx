"use client";

import { useEffect, useState } from "react";
import { brand, formatMoney, type Currency } from "@/config/brand";
import { useI18n } from "@/components/providers";

export default function BillingPage() {
  const { currency, setCurrency, locale } = useI18n();
  const [status, setStatus] = useState<any>(null);
  const [taxId, setTaxId] = useState("");

  const load = () => fetch("/api/billing/status").then((r) => r.json()).then((d) => {
    setStatus(d);
    if (d.taxId) setTaxId(d.taxId);
  });
  useEffect(() => { load(); }, []);

  const checkout = async (kind: string, credits?: number) => {
    const res = await fetch("/api/billing/checkout", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ kind, credits, currency, taxId }),
    });
    const data = await res.json();
    if (data.url) window.location.href = data.url;
  };

  return (
    <div>
      <h1 className="display" style={{ fontSize: 40, marginTop: 0 }}>Billing</h1>
      <div className="card" style={{ padding: 18, marginBottom: 16 }}>
        <div>Plan: <strong>{status?.plan}</strong></div>
        <div>Trial days left: {status?.trial?.daysLeft ?? "—"}</div>
        <div>API credits: {status?.credits}</div>
        <div>Stripe: {status?.stripe ? "configured" : status?.demo ? "demo mode" : "checkout required"}</div>
      </div>
      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        {brand.currencies.map((code) => (
          <button key={code} className={`chip ${currency === code ? "active" : ""}`} onClick={() => setCurrency(code as Currency)}>{code}</button>
        ))}
      </div>
      <label className="label">VAT / Tax ID</label>
      <input className="field" style={{ maxWidth: 280, marginBottom: 12 }} value={taxId} onChange={(e) => setTaxId(e.target.value)} />
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button className="btn btn-primary" onClick={() => checkout("pro_month")}>Pro monthly {formatMoney(brand.pricing.proMonthlyUsd, currency, locale)}</button>
        <button className="btn btn-accent" onClick={() => checkout("pro_year")}>Pro yearly {formatMoney(brand.pricing.proYearlyUsd, currency, locale)}</button>
        <button className="btn btn-primary" onClick={() => checkout("business_month")}>Business monthly {formatMoney(brand.pricing.businessMonthlyUsd, currency, locale)}</button>
        <button className="btn btn-accent" onClick={() => checkout("business_year")}>Business yearly {formatMoney(brand.pricing.businessYearlyUsd, currency, locale)}</button>
      </div>
      <h2>API credit packs</h2>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {brand.pricing.apiPacks.map((pack) => (
          <button key={pack.credits} className="btn btn-ghost" onClick={() => checkout("credits", pack.credits)}>
            {pack.credits.toLocaleString()} · {formatMoney(pack.usd, currency, locale)}
          </button>
        ))}
      </div>
    </div>
  );
}
