"use client";

import { useEffect, useState } from "react";
import { useI18n } from "./providers";
import { loadAnalyticsScripts } from "@/lib/analytics";

export function CookieBanner() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(!localStorage.getItem("qraft_cookies"));
  }, []);

  if (!open) return null;

  const choose = (value: string) => {
    localStorage.setItem("qraft_cookies", value);
    document.cookie = `qraft_cookies=${value}; path=/; max-age=31536000`;
    if (value === "all") loadAnalyticsScripts();
    setOpen(false);
  };

  return (
    <div className="card" style={{ position: "fixed", left: 16, bottom: 16, width: "min(380px, calc(100% - 32px))", padding: 18, zIndex: 50 }}>
      <strong>{t.cookies.title}</strong>
      <p className="muted" style={{ margin: "8px 0 14px", lineHeight: 1.5 }}>{t.cookies.body}</p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button className="btn btn-primary" onClick={() => choose("all")}>{t.cookies.accept}</button>
        <button className="btn btn-ghost" onClick={() => choose("essential")}>{t.cookies.essential}</button>
      </div>
    </div>
  );
}
