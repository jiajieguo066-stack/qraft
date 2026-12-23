"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { brand, localeLabels } from "@/config/brand";
import { useI18n } from "./providers";

type Me = {
  user: { name: string; email: string } | null;
  workspaces: { id: string; name: string; plan: string; kind: string }[];
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const { t, locale, setLocale } = useI18n();
  const pathname = usePathname();
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((data) => {
        if (!data.user) router.replace("/login");
        else setMe(data);
      });
  }, [router]);

  const links = [
    ["/app", t.app.dashboard],
    ["/app/codes", t.app.codes],
    ["/app/links", t.app.links],
    ["/app/barcodes", t.app.barcodes],
    ["/app/analytics", t.app.analytics],
    ["/app/api", t.app.api],
    ["/app/billing", t.app.billing],
    ["/app/settings", t.app.settings],
  ];

  if (!me?.user) return <div className="shell" style={{ padding: 40 }}>{t.common.loading}</div>;

  return (
    <div style={{ minHeight: "100vh" }}>
      <div className="topbar">
        <div className="shell" style={{ padding: "14px 0 12px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
            <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 800, fontSize: 20 }}>
              <span style={{ width: 30, height: 30, borderRadius: 11, background: "linear-gradient(135deg,#ff5a36,#ffb703)", display: "grid", placeItems: "center", color: "white", fontSize: 14 }}>Q</span>
              {brand.name}
            </Link>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <select
                className="field"
                style={{ width: "auto", padding: "8px 10px" }}
                onChange={async (e) => {
                  await fetch("/api/workspaces/switch", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: e.target.value }) });
                  window.location.reload();
                }}
                defaultValue={me.workspaces[0]?.id}
              >
                {me.workspaces.map((ws) => (
                  <option key={ws.id} value={ws.id}>{ws.name} · {ws.plan}</option>
                ))}
              </select>
              <select className="field" style={{ width: "auto", padding: "8px 10px" }} value={locale} onChange={(e) => setLocale(e.target.value as typeof locale)}>
                {brand.locales.map((code) => <option key={code} value={code}>{localeLabels[code]}</option>)}
              </select>
              <button
                className="btn btn-ghost"
                onClick={async () => {
                  await fetch("/api/auth/logout", { method: "POST" });
                  router.push("/");
                }}
              >
                {t.app.logout}
              </button>
            </div>
          </div>
          <nav className="app-tabs" style={{ marginTop: 12 }}>
            {links.map(([href, label]) => (
              <Link key={href} href={href} className={`app-tab ${pathname === href ? "active" : ""}`}>
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
      <main className="shell" style={{ padding: "28px 0 48px" }}>{children}</main>
    </div>
  );
}
