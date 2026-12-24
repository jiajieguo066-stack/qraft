"use client";

import { useEffect, useState } from "react";
import { QrStudio } from "@/components/qr-studio";

export default function CodesPage() {
  const [items, setItems] = useState<any[]>([]);
  const [name, setName] = useState("Campaign QR");
  const [message, setMessage] = useState("");

  const load = () => fetch("/api/qr").then((r) => r.json()).then((d) => setItems(d.items || []));
  useEffect(() => { load(); }, []);

  const save = async () => {
    const res = await fetch("/api/qr", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name, qr_type: "url", fields: { url: window.location.origin }, mode: "custom" }),
    });
    const data = await res.json();
    setMessage(data.error || `Saved ${data.slug ? `/r/${data.slug}` : "static code"}`);
    load();
  };

  return (
    <div>
      <h1 className="display" style={{ fontSize: 40, marginTop: 0 }}>QR codes</h1>
      <QrStudio compact />
      <div className="card" style={{ padding: 16, marginTop: 16, display: "flex", gap: 8, flexWrap: "wrap" }}>
        <input className="field" style={{ maxWidth: 240 }} value={name} onChange={(e) => setName(e.target.value)} />
        <button className="btn btn-primary" onClick={save}>Save dynamic URL code</button>
        {message && <span className="muted">{message}</span>}
      </div>
      <div style={{ display: "grid", gap: 10, marginTop: 16 }}>
        {items.map((item) => (
          <div key={item.id} className="card" style={{ padding: 14, display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
            <div>
              <strong>{item.name}</strong>
              <div className="muted">{item.qr_type} · {item.kind} {item.slug ? `· /r/${item.slug}` : ""}</div>
            </div>
            {item.slug && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const dest = new FormData(e.currentTarget).get("dest") as string;
                  await fetch(`/api/qr/${item.id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ destination_url: dest }) });
                  load();
                }}
                style={{ display: "flex", gap: 8 }}
              >
                <input className="field" name="dest" defaultValue={item.destination_url || ""} />
                <button className="btn btn-ghost">Update destination</button>
              </form>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
