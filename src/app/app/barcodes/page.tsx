"use client";

import { useEffect, useState } from "react";
import { barcodeFormatLabels, barcodeFormats, type BarcodeFormat } from "@/config/brand";

export default function BarcodesPage() {
  const [format, setFormat] = useState<BarcodeFormat>("CODE128");
  const [value, setValue] = useState("HARBOR-CRATE-08");
  const [svg, setSvg] = useState("");
  const [error, setError] = useState("");
  const [items, setItems] = useState<any[]>([]);

  const load = () => fetch("/api/barcodes").then((r) => r.json()).then((d) => setItems(d.items || []));
  useEffect(() => { load(); }, []);

  const generate = async (save = false) => {
    const res = await fetch("/api/barcodes", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ format, value, save, name: value }),
    });
    const data = await res.json();
    if (!res.ok) setError(data.error);
    else {
      setError("");
      setSvg(data.svg);
      if (save) load();
    }
  };

  return (
    <div>
      <h1 className="display" style={{ fontSize: 40, marginTop: 0 }}>Barcodes</h1>
      <div className="card" style={{ padding: 16, display: "grid", gap: 10, maxWidth: 560 }}>
        <select className="field" value={format} onChange={(e) => setFormat(e.target.value as BarcodeFormat)}>
          {barcodeFormats.map((f) => <option key={f} value={f}>{barcodeFormatLabels[f]}</option>)}
        </select>
        <input className="field" value={value} onChange={(e) => setValue(e.target.value)} />
        <div style={{ display: "flex", gap: 8 }}>
          <button className="btn btn-primary" onClick={() => generate(false)}>Preview</button>
          <button className="btn btn-ghost" onClick={() => generate(true)}>Save</button>
        </div>
        {error && <p style={{ color: "var(--accent)" }}>{error}</p>}
        {svg && <div dangerouslySetInnerHTML={{ __html: svg }} />}
      </div>
      <div style={{ marginTop: 16, display: "grid", gap: 8 }}>
        {items.map((item) => <div key={item.id} className="card" style={{ padding: 12 }}>{item.name} · {item.format} · {item.value}</div>)}
      </div>
    </div>
  );
}
