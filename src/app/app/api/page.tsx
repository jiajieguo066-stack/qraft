"use client";

import { useEffect, useState } from "react";

export default function ApiPage() {
  const [key, setKey] = useState("");
  const [credits, setCredits] = useState<number | null>(null);
  const [data, setData] = useState(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000");
  const [mode, setMode] = useState("custom");
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    fetch("/api/auth/me").then((r) => r.json()).then((me) => {
      setKey(me.workspaces?.[0]?.api_key || "");
      setCredits(me.workspaces?.[0]?.api_credits ?? null);
    });
  }, []);

  const run = async () => {
    const res = await fetch("/api/v1/qrcode", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify({ data, mode, format: "png" }),
    });
    const json = await res.json();
    setResult(json);
    if (json.creditsRemaining != null) setCredits(json.creditsRemaining);
  };

  return (
    <div>
      <h1 className="display" style={{ fontSize: 40, marginTop: 0 }}>API playground</h1>
      <p className="muted">POST /api/v1/qrcode · 2 / 7 / 12 credits · remaining {credits ?? "—"}</p>
      <div className="card" style={{ padding: 16, display: "grid", gap: 10, maxWidth: 640 }}>
        <label className="label">Workspace API key</label>
        <input className="field" value={key} onChange={(e) => setKey(e.target.value)} />
        <label className="label">Payload</label>
        <input className="field" value={data} onChange={(e) => setData(e.target.value)} />
        <select className="field" value={mode} onChange={(e) => setMode(e.target.value)}>
          <option value="custom">Custom QR · 2 credits</option>
          <option value="image">Image QR · 7 credits</option>
          <option value="ai">AI Art QR · 12 credits</option>
        </select>
        <button className="btn btn-primary" onClick={run}>Send request</button>
        {result?.dataUrl && <img src={result.dataUrl} alt="API QR" style={{ width: 220, borderRadius: 16 }} />}
        {result && <pre style={{ whiteSpace: "pre-wrap", fontSize: 12 }}>{JSON.stringify({ ...result, dataUrl: result.dataUrl ? "[data-url]" : undefined, svg: result.svg ? "[svg]" : undefined }, null, 2)}</pre>}
      </div>
      <div className="card" style={{ padding: 16, marginTop: 16 }}>
        <strong>Example</strong>
        <pre style={{ whiteSpace: "pre-wrap" }}>{`curl -X POST /api/v1/qrcode \\
  -H "Authorization: Bearer ${key || "qk_live_..."}" \\
  -H "Content-Type: application/json" \\
  -d '{"data":"${data}","mode":"custom","format":"png"}'`}</pre>
      </div>
    </div>
  );
}
