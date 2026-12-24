"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import jsQR from "jsqr";
import { jsPDF } from "jspdf";
import { aiStyles, qrTypes, type AiStyleId, type QrTypeId } from "@/config/brand";
import { useI18n } from "./providers";
import { contrastRatio, evaluateStyle } from "@/lib/qr/contrast";
import { drawQrToCanvas, type CanvasStyle } from "@/lib/qr/canvas";
import { destinationFromFields, encodeStaticPayload, isDynamicType } from "@/lib/qr/payload";
import { renderSvg } from "@/lib/qr/render";
import { artTemplates, defaultStyle, logoPresets, type DotStyle, type EyeStyle, type QrStyle } from "@/lib/qr/style";
import { track } from "@/lib/analytics";
import { siteUrl } from "@/lib/site-url";

type Mode = "custom" | "ai" | "image";

const defaultFields: Record<string, string> = {
  url: siteUrl(),
  text: "Crafted with Qraft",
  ssid: "HarborGuest",
  password: "rye-and-salt",
  encryption: "WPA",
  firstName: "Mira",
  lastName: "Chen",
  email: "hello@qraft.app",
  phone: "+14155550148",
  message: "Hello from Qraft",
  title: "Opening night",
  handle: "qraft",
};

export function QrStudio({
  initialType = "url",
  initialFields,
  compact = false,
}: {
  initialType?: QrTypeId | string;
  initialFields?: Record<string, string>;
  compact?: boolean;
}) {
  const { t } = useI18n();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<Mode>("custom");
  const [type, setType] = useState<string>(initialType);
  const [fields, setFields] = useState<Record<string, string>>({ ...defaultFields, ...(initialFields || {}) });
  const [style, setStyle] = useState<QrStyle>({ ...defaultStyle });
  const [prompt, setPrompt] = useState("bright citrus market, coral and lemon paper shapes");
  const [aiStyle, setAiStyle] = useState<AiStyleId>("watercolor");
  const [logoImage, setLogoImage] = useState<HTMLImageElement | null>(null);
  const [bgImage, setBgImage] = useState<HTMLImageElement | null>(null);
  const [scan, setScan] = useState({ scannable: false, contrast: 0, decoded: null as string | null, quietZoneOk: true, contrastOk: true });
  const [busy, setBusy] = useState(false);

  const payload = useMemo(() => {
    if (isDynamicType(type)) {
      const origin = typeof window !== "undefined" ? window.location.origin : siteUrl();
      return destinationFromFields(type, fields, origin, "preview");
    }
    return encodeStaticPayload(type, fields) || fields.url || siteUrl();
  }, [type, fields]);

  useEffect(() => {
    setType(initialType);
    if (initialFields) setFields((prev) => ({ ...prev, ...initialFields }));
  }, [initialType, initialFields]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const canvasStyle: CanvasStyle = {
      ...style,
      aiStyle: mode === "ai" ? aiStyle : undefined,
      aiPrompt: prompt,
      logoImage,
      imageElement: mode === "image" ? bgImage : null,
      fg: style.fg,
      bg: style.bg,
    };
    drawQrToCanvas(canvas, payload, canvasStyle, compact ? 560 : 720);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const decoded = jsQR(image.data, image.width, image.height, { inversionAttempts: "attemptBoth" })?.data ?? null;
    const check = evaluateStyle({
      fg: canvasStyle.fg,
      bg: canvasStyle.bg,
      quietZone: style.quietZone,
      decoded,
      expected: payload,
    });
    setScan({ ...check, decoded });
    track("qr_generated", { code_type: type, is_dynamic: isDynamicType(type), style: mode });
    track("qr_scan_check_completed", { readable: check.scannable, score: check.contrast });
    track("tool_completed", { tool_name: "qr_generator", duration_ms: 0, result_score: check.contrast });
  }, [payload, style, mode, aiStyle, prompt, logoImage, bgImage, compact, type]);

  const updateField = (key: string, value: string) => setFields((prev) => ({ ...prev, [key]: value }));

  const loadImage = (file: File, setter: (img: HTMLImageElement) => void) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => setter(img);
      img.src = String(reader.result);
      if (setter === setLogoImage) setStyle((s) => ({ ...s, logoDataUrl: String(reader.result) }));
      if (setter === setBgImage) setStyle((s) => ({ ...s, imageDataUrl: String(reader.result) }));
    };
    reader.readAsDataURL(file);
  };

  const generateArt = async () => {
    setBusy(true);
    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ prompt, style: aiStyle }),
      });
      const data = await res.json();
      if (data.imageDataUrl) {
        const img = new Image();
        img.onload = () => setBgImage(img);
        img.src = data.imageDataUrl;
      }
      setMode("ai");
      setStyle((s) => ({
        ...s,
        aiStyle,
        aiPrompt: prompt,
        fg: "#1D2433",
        bg: "#FFF8EF",
      }));
    } finally {
      setBusy(false);
    }
  };

  const download = async (format: "png" | "svg" | "webp" | "pdf") => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    track("qr_downloaded", { format, is_logged_in: document.cookie.includes("qraft_session") });
    if (format === "svg") {
      const svg = renderSvg(payload, { ...style, aiStyle: mode === "ai" ? aiStyle : undefined }, 1024);
      triggerDownload(svg, "qraft-code.svg", "image/svg+xml");
      return;
    }
    if (format === "pdf") {
      const pdf = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });
      const png = canvas.toDataURL("image/png");
      pdf.addImage(png, "PNG", 80, 80, 430, 430);
      pdf.save("qraft-code.pdf");
      return;
    }
    const mime = format === "webp" ? "image/webp" : "image/png";
    const url = canvas.toDataURL(mime, 0.95);
    const a = document.createElement("a");
    a.href = url;
    a.download = `qraft-code.${format}`;
    a.click();
  };

  return (
    <div id="studio" className="card" style={{ padding: 18 }}>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        {(["custom", "ai", "image"] as Mode[]).map((m) => (
          <button key={m} className={`chip ${mode === m ? "active" : ""}`} onClick={() => setMode(m)}>
            {m === "custom" ? t.modes.custom : m === "ai" ? t.modes.ai : t.modes.image}
          </button>
        ))}
      </div>
      <div className="grid-2">
        <div style={{ display: "grid", gap: 12 }}>
          <div>
            <label className="label">{t.studio.type}</label>
            <select className="field" value={type} onChange={(e) => setType(e.target.value)}>
              {qrTypes.map((item) => (
                <option key={item.id} value={item.id}>{item.label}</option>
              ))}
            </select>
          </div>
          <TypeFields type={type} fields={fields} onChange={updateField} destinationLabel={t.studio.destination} />
          {mode === "ai" && (
            <>
              <div>
                <label className="label">{t.studio.prompt}</label>
                <textarea className="field" rows={3} value={prompt} onChange={(e) => setPrompt(e.target.value)} />
              </div>
              <div>
                <label className="label">{t.studio.style}</label>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {aiStyles.map((s) => (
                    <button key={s.id} className={`chip ${aiStyle === s.id ? "active" : ""}`} onClick={() => setAiStyle(s.id)}>{s.label}</button>
                  ))}
                </div>
              </div>
              <button className="btn btn-accent" onClick={generateArt} disabled={busy}>{busy ? t.common.loading : t.studio.generateArt}</button>
            </>
          )}
          {mode === "image" && (
            <>
              <div>
                <label className="label">{t.studio.uploadImage}</label>
                <input className="field" type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && loadImage(e.target.files[0], setBgImage)} />
              </div>
              <Range label={t.studio.opacity} value={style.imageOpacity ?? 0.28} min={0.1} max={0.7} step={0.02} onChange={(v) => setStyle({ ...style, imageOpacity: v })} />
              <Range label={t.studio.scale} value={style.imageScale ?? 0.72} min={0.4} max={1} step={0.02} onChange={(v) => setStyle({ ...style, imageScale: v })} />
            </>
          )}
          {mode === "custom" && (
            <>
              <Picker label={t.studio.dots} value={style.dots} options={["square", "rounded", "dots", "classy", "diamond"]} onChange={(v) => setStyle({ ...style, dots: v as DotStyle })} />
              <Picker label={t.studio.eyes} value={style.eyes} options={["square", "rounded", "circle", "leaf"]} onChange={(v) => setStyle({ ...style, eyes: v as EyeStyle })} />
            </>
          )}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div>
              <label className="label">{t.studio.fg}</label>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <span style={{ width: 28, height: 28, borderRadius: 8, background: style.fg, border: "1px solid var(--line)" }} />
                <input className="field" type="color" value={style.fg} onChange={(e) => setStyle({ ...style, fg: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="label">{t.studio.bg}</label>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <span style={{ width: 28, height: 28, borderRadius: 8, background: style.bg, border: "1px solid var(--line)" }} />
                <input className="field" type="color" value={style.bg} onChange={(e) => setStyle({ ...style, bg: e.target.value })} />
              </div>
            </div>
          </div>
          <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input type="checkbox" checked={style.transparent} onChange={(e) => setStyle({ ...style, transparent: e.target.checked })} />
            {t.studio.transparent}
          </label>
          <div>
            <label className="label">{t.studio.logo}</label>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
              {logoPresets.map((logo) => (
                <button
                  key={logo.id}
                  className="chip"
                  onClick={() => {
                    const img = new Image();
                    img.onload = () => setLogoImage(img);
                    img.src = logo.svg;
                    setStyle({ ...style, logoDataUrl: logo.svg, ecc: "H" });
                  }}
                >
                  {logo.label}
                </button>
              ))}
            </div>
            <input className="field" type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && loadImage(e.target.files[0], setLogoImage)} />
          </div>
          <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input type="checkbox" checked={style.frame} onChange={(e) => setStyle({ ...style, frame: e.target.checked })} />
            {t.studio.frame}
          </label>
          <div>
            <label className="label">{t.studio.caption}</label>
            <input className="field" value={style.caption} onChange={(e) => setStyle({ ...style, caption: e.target.value })} />
          </div>
          <div>
            <label className="label">{t.studio.ecc}</label>
            <select className="field" value={style.ecc} onChange={(e) => setStyle({ ...style, ecc: e.target.value as QrStyle["ecc"] })}>
              {["L", "M", "Q", "H"].map((level) => <option key={level}>{level}</option>)}
            </select>
          </div>
        </div>
        <div>
          <div className="stage">
            <canvas ref={canvasRef} style={{ width: "min(100%, 420px)", height: "auto", borderRadius: 18, background: style.transparent ? "repeating-conic-gradient(#ddd 0 25%, #fff 0 50%) 0 0 / 16px 16px" : undefined }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginTop: 14, flexWrap: "wrap" }}>
            <div>
              <strong style={{ color: scan.scannable ? "var(--ok)" : "var(--accent)" }}>
                {scan.scannable ? t.studio.scannable : t.studio.notScannable}
              </strong>
              <div className="muted" style={{ fontSize: 13 }}>
                {t.studio.contrast} {contrastRatio(style.fg, style.bg).toFixed(2)} · {t.studio.quietZone} {style.quietZone >= 4 ? "OK" : "Low"}
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button className="btn btn-primary" onClick={() => download("png")}>{t.studio.downloadPng}</button>
              <button className="btn btn-ghost" onClick={() => download("svg")}>{t.studio.downloadSvg}</button>
              <button className="btn btn-ghost" onClick={() => download("webp")}>{t.studio.downloadWebp}</button>
              <button className="btn btn-ghost" onClick={() => download("pdf")}>{t.studio.downloadPdf}</button>
            </div>
          </div>
        </div>
      </div>
      {!compact && (
        <div id="studio-gallery" style={{ marginTop: 22 }}>
          <div className="label">{t.gallery.title}</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 10 }}>
            {artTemplates.map((tpl) => (
              <button
                key={tpl.id}
                className="card"
                style={{ padding: 12, textAlign: "left", cursor: "pointer" }}
                onClick={() => {
                  setMode("ai");
                  setAiStyle(tpl.style);
                  setPrompt(tpl.prompt);
                  setStyle((s) => ({ ...s, fg: tpl.fg, bg: tpl.bg, aiStyle: tpl.style, frame: true }));
                }}
              >
                <div style={{ height: 84, borderRadius: 16, background: tpl.preview, marginBottom: 8 }} />
                <strong style={{ fontSize: 13 }}>{tpl.title}</strong>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function TypeFields({
  type,
  fields,
  onChange,
  destinationLabel,
}: {
  type: string;
  fields: Record<string, string>;
  onChange: (key: string, value: string) => void;
  destinationLabel: string;
}) {
  if (type === "wifi") {
    return (
      <>
        <Field label="SSID" value={fields.ssid} onChange={(v) => onChange("ssid", v)} />
        <Field label="Password" value={fields.password} onChange={(v) => onChange("password", v)} />
      </>
    );
  }
  if (type === "vcard") {
    return (
      <>
        <Field label="First name" value={fields.firstName} onChange={(v) => onChange("firstName", v)} />
        <Field label="Last name" value={fields.lastName} onChange={(v) => onChange("lastName", v)} />
        <Field label="Phone" value={fields.phone} onChange={(v) => onChange("phone", v)} />
        <Field label="Email" value={fields.email} onChange={(v) => onChange("email", v)} />
      </>
    );
  }
  if (type === "email") {
    return (
      <>
        <Field label="Email" value={fields.email} onChange={(v) => onChange("email", v)} />
        <Field label="Subject" value={fields.subject || ""} onChange={(v) => onChange("subject", v)} />
      </>
    );
  }
  if (type === "sms" || type === "phone" || type === "whatsapp") {
    return (
      <>
        <Field label="Phone" value={fields.phone} onChange={(v) => onChange("phone", v)} />
        {type !== "phone" && <Field label="Message" value={fields.message} onChange={(v) => onChange("message", v)} />}
      </>
    );
  }
  if (type === "text") return <Field label="Text" value={fields.text} onChange={(v) => onChange("text", v)} />;
  if (type === "event") {
    return (
      <>
        <Field label="Title" value={fields.title} onChange={(v) => onChange("title", v)} />
        <Field label="Start" value={fields.start || ""} onChange={(v) => onChange("start", v)} />
        <Field label="Location" value={fields.location || ""} onChange={(v) => onChange("location", v)} />
      </>
    );
  }
  if (type === "crypto") {
    return (
      <>
        <Field label="Address" value={fields.address || ""} onChange={(v) => onChange("address", v)} />
        <Field label="Amount" value={fields.amount || ""} onChange={(v) => onChange("amount", v)} />
      </>
    );
  }
  if (type === "instagram") return <Field label="Handle or URL" value={fields.handle} onChange={(v) => onChange("handle", v)} />;
  return <Field label={destinationLabel} value={fields.url} onChange={(v) => onChange("url", v)} />;
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="label">{label}</label>
      <input className="field" value={value || ""} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function Picker({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="label">{label}</label>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {options.map((opt) => (
          <button key={opt} className={`chip ${value === opt ? "active" : ""}`} onClick={() => onChange(opt)}>{opt}</button>
        ))}
      </div>
    </div>
  );
}

function Range({ label, value, min, max, step, onChange }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void }) {
  return (
    <div>
      <label className="label">{label}</label>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} style={{ width: "100%" }} />
    </div>
  );
}

function triggerDownload(content: string, filename: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
