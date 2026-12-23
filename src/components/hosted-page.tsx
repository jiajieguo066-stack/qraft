"use client";

import { useState } from "react";
import { brand } from "@/config/brand";

export function HostedPage({
  slug,
  type,
  name,
  hosted,
  destination,
  qrId,
}: {
  slug: string;
  type: string;
  name: string;
  hosted: Record<string, unknown>;
  destination: string | null;
  qrId: string;
}) {
  const [sent, setSent] = useState(false);
  const [message, setMessage] = useState("");
  const [rating, setRating] = useState(5);

  const downloadVcf = () => {
    const v = hosted as Record<string, string>;
    const body = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      `FN:${v.firstName || ""} ${v.lastName || ""}`,
      v.org ? `ORG:${v.org}` : "",
      v.title ? `TITLE:${v.title}` : "",
      v.phone ? `TEL:${v.phone}` : "",
      v.email ? `EMAIL:${v.email}` : "",
      "END:VCARD",
    ]
      .filter(Boolean)
      .join("\n");
    const blob = new Blob([body], { type: "text/vcard" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${slug}.vcf`;
    a.click();
  };

  const sendFeedback = async () => {
    await fetch("/api/feedback", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ qrId, rating, message }),
    });
    setSent(true);
  };

  return (
    <main style={{ minHeight: "100vh", background: "linear-gradient(180deg,#fff8ef,#ffe7c7)", color: "#1d2433", padding: 24 }}>
      <div className="card" style={{ maxWidth: 440, margin: "0 auto", padding: 24 }}>
        <div style={{ color: "#ff5a36", fontSize: 12, letterSpacing: "0.14em", fontWeight: 800 }}>{brand.name.toUpperCase()}</div>
        <h1 className="display" style={{ fontSize: 36, margin: "8px 0 16px" }}>{String(hosted.restaurant || hosted.title || name)}</h1>

        {type === "restaurant-menu" && (
          <div>
            <p style={{ opacity: 0.7 }}>{String(hosted.tagline || "")}</p>
            {Array.isArray(hosted.sections) &&
              (hosted.sections as { name: string; items: { name: string; price: string; note: string }[] }[]).map((section) => (
                <div key={section.name} style={{ marginTop: 18 }}>
                  <strong>{section.name}</strong>
                  {section.items.map((item) => (
                    <div key={item.name} style={{ display: "flex", justifyContent: "space-between", gap: 12, marginTop: 10 }}>
                      <div>
                        <div>{item.name}</div>
                        <div style={{ opacity: 0.55, fontSize: 13 }}>{item.note}</div>
                      </div>
                      <div>${item.price}</div>
                    </div>
                  ))}
                </div>
              ))}
          </div>
        )}

        {type === "vcard" && (
          <div>
            <p>{String(hosted.title || "")} · {String(hosted.org || "")}</p>
            <p>{String(hosted.phone || "")}</p>
            <p>{String(hosted.email || "")}</p>
            <button className="btn btn-accent" onClick={downloadVcf}>Download .vcf</button>
          </div>
        )}

        {type === "coupon" && (
          <div>
            <p>{String(hosted.detail || "")}</p>
            <div style={{ fontSize: 32, letterSpacing: "0.16em", margin: "16px 0" }}>{String(hosted.code || "")}</div>
            <p style={{ opacity: 0.6 }}>{String(hosted.expires || "")}</p>
          </div>
        )}

        {type === "feedback" && (
          <div>
            {sent ? <p>Thank you. Your note was saved.</p> : (
              <>
                <input type="range" min={1} max={5} value={rating} onChange={(e) => setRating(Number(e.target.value))} />
                <textarea className="field" style={{ marginTop: 10 }} value={message} onChange={(e) => setMessage(e.target.value)} />
                <button className="btn btn-accent" style={{ marginTop: 10 }} onClick={sendFeedback}>Send feedback</button>
              </>
            )}
          </div>
        )}

        {type === "gallery" && <p>Gallery experience for {name}.</p>}
        {type === "smart-link" && (
          <div>
            <p>Links from this bio page.</p>
            {destination && <a className="btn btn-accent" href={destination}>Open destination</a>}
          </div>
        )}

        {!["restaurant-menu", "vcard", "coupon", "feedback", "gallery", "smart-link"].includes(type) && destination && (
          <a className="btn btn-accent" href={destination}>Continue</a>
        )}

        <p style={{ opacity: 0.45, marginTop: 28, fontSize: 12 }}>Powered by {brand.name}</p>
      </div>
    </main>
  );
}
