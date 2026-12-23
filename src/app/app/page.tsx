"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function DashboardPage() {
  const [me, setMe] = useState<any>(null);
  const [analytics, setAnalytics] = useState<any>(null);

  useEffect(() => {
    fetch("/api/auth/me").then((r) => r.json()).then(setMe);
    fetch("/api/analytics").then((r) => r.json()).then(setAnalytics);
  }, []);

  const ws = me?.workspaces?.[0];
  return (
    <div>
      <h1 className="display" style={{ fontSize: 40, marginTop: 0 }}>Workspace</h1>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
        <Stat label="Plan" value={ws?.plan || "—"} />
        <Stat label="QR codes" value={String(ws?.counts?.qr ?? "—")} />
        <Stat label="Smart Links" value={String(ws?.counts?.links ?? "—")} />
        <Stat label="Scans (30d)" value={String(analytics?.total ?? "—")} />
        <Stat label="API credits" value={String(ws?.api_credits ?? "—")} />
        <Stat label="Trial days left" value={ws?.trial?.daysLeft != null ? String(ws.trial.daysLeft) : "—"} />
      </div>
      <div style={{ display: "flex", gap: 10, marginTop: 20, flexWrap: "wrap" }}>
        <Link href="/app/codes" className="btn btn-primary">Create QR</Link>
        <Link href="/app/analytics" className="btn btn-ghost">Open analytics</Link>
        <a href="/r/studio" className="btn btn-ghost">Test demo redirect</a>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card" style={{ padding: 16 }}>
      <div className="label">{label}</div>
      <div className="display" style={{ fontSize: 28 }}>{value}</div>
    </div>
  );
}
