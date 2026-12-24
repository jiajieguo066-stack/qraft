"use client";

import { useEffect, useState } from "react";
import { track } from "@/lib/analytics";

export function BarcodeWidget({
  slug,
  format,
  bcid,
  defaultValue,
}: {
  slug: string;
  format: string;
  bcid: string;
  defaultValue: string;
}) {
  const [value, setValue] = useState(defaultValue);
  const [svg, setSvg] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch("/api/public/barcode", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ slug, format, bcid, value }),
          signal: controller.signal,
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Unable to render barcode");
        setSvg(data.svg);
        setError("");
        track("tool_completed", { tool_name: "barcode_generator", duration_ms: 0 });
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        setSvg("");
        setError(err instanceof Error ? err.message : "Unable to render barcode");
        track("tool_failed", { tool_name: "barcode_generator", error_code: "render_failed" });
      }
    }, 150);
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [slug, format, bcid, value]);

  return (
    <div className="card" style={{ padding: 18, maxWidth: 640 }}>
      <label className="label">Value</label>
      <input
        className="field"
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          track("tool_started", { tool_name: "barcode_generator", input_type: format });
        }}
      />
      <div style={{ marginTop: 16, background: "#fff", padding: 12, borderRadius: 12, overflow: "auto" }}>
        {svg ? <div dangerouslySetInnerHTML={{ __html: svg }} /> : <p className="muted">Rendering barcode…</p>}
      </div>
      {error && <p style={{ color: "var(--accent)" }}>{error}</p>}
    </div>
  );
}
