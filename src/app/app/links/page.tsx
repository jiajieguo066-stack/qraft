"use client";

import { useEffect, useState } from "react";

export default function LinksPage() {
  const [items, setItems] = useState<any[]>([]);
  const [name, setName] = useState("Campaign link");
  const [url, setUrl] = useState("");
  useEffect(() => { setUrl(window.location.origin); }, []);
  const load = () => fetch("/api/links").then((r) => r.json()).then((d) => setItems(d.items || []));
  useEffect(() => { load(); }, []);

  return (
    <div>
      <h1 className="display" style={{ fontSize: 40, marginTop: 0 }}>Smart Links</h1>
      <div className="card" style={{ padding: 16, display: "flex", gap: 8, flexWrap: "wrap" }}>
        <input className="field" style={{ maxWidth: 200 }} value={name} onChange={(e) => setName(e.target.value)} />
        <input className="field" style={{ maxWidth: 280 }} value={url} onChange={(e) => setUrl(e.target.value)} />
        <button className="btn btn-primary" onClick={async () => {
          await fetch("/api/links", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name, destination_url: url }) });
          load();
        }}>Create</button>
      </div>
      <div style={{ display: "grid", gap: 10, marginTop: 16 }}>
        {items.map((item) => (
          <div key={item.id} className="card" style={{ padding: 14 }}>
            <strong>{item.name}</strong>
            <div className="muted">/r/{item.slug} → {item.destination_url}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
