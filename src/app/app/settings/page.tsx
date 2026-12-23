"use client";

import { useEffect, useState } from "react";
import { brand, timezones } from "@/config/brand";

export default function SettingsPage() {
  const [ws, setWs] = useState<any>(null);
  const [hooks, setHooks] = useState<any>({ items: [], deliveries: [] });
  const [hookUrl, setHookUrl] = useState("https://example.com/qraft-webhook");
  const [teamName, setTeamName] = useState("New studio");

  const load = async () => {
    const me = await fetch("/api/auth/me").then((r) => r.json());
    setWs(me.workspaces?.[0]);
    const wh = await fetch("/api/webhooks").then((r) => r.json());
    setHooks(wh);
  };
  useEffect(() => { load(); }, []);

  if (!ws) return <p>Loading settings…</p>;

  return (
    <div style={{ display: "grid", gap: 16, maxWidth: 720 }}>
      <h1 className="display" style={{ fontSize: 40, marginTop: 0 }}>Settings</h1>
      <div className="card" style={{ padding: 16, display: "grid", gap: 10 }}>
        <label className="label">Workspace timezone</label>
        <select className="field" defaultValue={ws.timezone} onChange={(e) => fetch("/api/settings", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ timezone: e.target.value }) })}>
          {timezones.map((tz) => <option key={tz}>{tz}</option>)}
        </select>
        <label className="label">Custom domain</label>
        <input className="field" defaultValue={ws.custom_domain || ""} placeholder="qr.yourbrand.com" onBlur={(e) => fetch("/api/settings", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ customDomain: e.target.value }) })} />
        <p className="muted">Create a CNAME from your domain to {brand.domain}. Then verify.</p>
        <button className="btn btn-ghost" onClick={() => fetch("/api/domains/verify", { method: "POST" }).then(load)}>Verify CNAME</button>
        <div className="muted">Verified: {ws.custom_domain_verified ? "yes" : "no"}</div>
      </div>

      <div className="card" style={{ padding: 16 }}>
        <strong>Signed webhooks</strong>
        <p className="muted">HMAC SHA-256 via x-qraft-signature. Events: qrcode.scanned, link.clicked.</p>
        <div style={{ display: "flex", gap: 8 }}>
          <input className="field" value={hookUrl} onChange={(e) => setHookUrl(e.target.value)} />
          <button className="btn btn-primary" onClick={async () => {
            await fetch("/api/webhooks", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url: hookUrl }) });
            load();
          }}>Add</button>
        </div>
        {hooks.items?.map((h: any) => (
          <div key={h.id} style={{ marginTop: 10 }}>
            {h.url}
            <button className="btn btn-ghost" style={{ marginLeft: 8 }} onClick={() => fetch("/api/webhooks", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ testId: h.id }) }).then(load)}>Test delivery</button>
          </div>
        ))}
        <h3>Delivery log</h3>
        {hooks.deliveries?.map((d: any) => <div key={d.id} className="muted">{d.created_at} · {d.event} · {d.status}</div>)}
      </div>

      <div className="card" style={{ padding: 16, display: "flex", gap: 8 }}>
        <input className="field" value={teamName} onChange={(e) => setTeamName(e.target.value)} />
        <button className="btn btn-primary" onClick={() => fetch("/api/workspaces", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: teamName }) }).then(() => window.location.reload())}>Create workspace</button>
      </div>

      <div className="card" style={{ padding: 16, display: "flex", gap: 8, flexWrap: "wrap" }}>
        <a className="btn btn-ghost" href="/api/settings/export">Export workspace data</a>
        <button className="btn btn-ghost" onClick={() => fetch("/api/settings/delete", { method: "POST" }).then((r) => r.json()).then((d) => alert(d.error || "Workspace deleted"))}>Delete workspace</button>
      </div>
    </div>
  );
}
