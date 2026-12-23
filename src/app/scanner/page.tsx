"use client";

import { useState } from "react";
import jsQR from "jsqr";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function ScannerPage() {
  const [result, setResult] = useState<string>("");
  const [error, setError] = useState("");

  const onFile = (file: File) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0);
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const decoded = jsQR(data.data, data.width, data.height, { inversionAttempts: "attemptBoth" });
      if (decoded) {
        setResult(decoded.data);
        setError("");
      } else {
        setResult("");
        setError("No QR code found in that image.");
      }
    };
    img.src = URL.createObjectURL(file);
  };

  return (
    <>
      <SiteHeader />
      <main className="shell" style={{ paddingBottom: 48 }}>
        <h1 className="display" style={{ fontSize: 48 }}>Free QR scanner</h1>
        <p className="muted">Upload a photo or screenshot. Decoding runs entirely in your browser.</p>
        <div className="card" style={{ padding: 22, marginTop: 18, maxWidth: 560 }}>
          <input className="field" type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
          {result && <p style={{ marginTop: 16 }}><strong>Decoded:</strong> {result}</p>}
          {error && <p style={{ marginTop: 16, color: "var(--accent)" }}>{error}</p>}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
