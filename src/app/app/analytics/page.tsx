"use client";

import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useI18n } from "@/components/providers";

export default function AnalyticsPage() {
  const { timezone } = useI18n();
  const [data, setData] = useState<any>(null);
  const [wsTz, setWsTz] = useState(timezone);

  useEffect(() => {
    fetch("/api/analytics").then((r) => r.json()).then(setData);
    fetch("/api/auth/me").then((r) => r.json()).then((me) => {
      if (me.workspaces?.[0]?.timezone) setWsTz(me.workspaces[0].timezone);
    });
  }, []);

  if (!data) return <p>Loading analytics…</p>;

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <h1 className="display" style={{ fontSize: 40, marginTop: 0 }}>Analytics</h1>
        <a className="btn btn-ghost" href="/api/analytics?format=csv">Export CSV</a>
      </div>
      <p className="muted">Times shown in {wsTz}. Events are stored in UTC.</p>
      <div className="card" style={{ padding: 16, height: 320 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data.series}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" hide />
            <YAxis />
            <Tooltip />
            <Bar dataKey="scans" fill="#ff5a36" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12, marginTop: 16 }}>
        <Breakdown title="Devices" map={data.byDevice} />
        <Breakdown title="OS" map={data.byOs} />
        <Breakdown title="Browsers" map={data.byBrowser} />
        <Breakdown title="UTM source" map={data.byUtm} />
      </div>
      <h2>Top codes</h2>
      {data.top.map((row: any) => <div key={row.slug} className="card" style={{ padding: 12, marginBottom: 8 }}>{row.slug} · {row.scans} scans</div>)}
      <h2>Recent scans</h2>
      {data.recent.map((row: any) => (
        <div key={row.id} className="muted" style={{ fontSize: 13, marginBottom: 6 }}>
          {new Date(row.occurred_at).toLocaleString(undefined, { timeZone: wsTz })} · {row.slug} · {row.device_type} · {row.os} · {row.browser}
        </div>
      ))}
    </div>
  );
}

function Breakdown({ title, map }: { title: string; map: Record<string, number> }) {
  return (
    <div className="card" style={{ padding: 16 }}>
      <strong>{title}</strong>
      {Object.entries(map || {}).map(([k, v]) => <div key={k} className="muted">{k}: {v}</div>)}
    </div>
  );
}
