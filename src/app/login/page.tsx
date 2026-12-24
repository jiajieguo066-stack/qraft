"use client";

import { useState } from "react";
import { brand } from "@/config/brand";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { track } from "@/lib/analytics";

export default function LoginPage() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState<string>(brand.demoEmail);
  const [password, setPassword] = useState<string>(brand.demoPassword);
  const [name, setName] = useState("Studio");
  const [error, setError] = useState("");

  const submit = async () => {
    const res = await fetch(mode === "login" ? "/api/auth/login" : "/api/auth/register", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password, name }),
    });
    const data = await res.json();
    if (!res.ok) setError(data.error || "Unable to continue");
    else window.location.href = "/app";
  };

  const demo = async () => {
    await fetch("/api/auth/demo", { method: "POST" });
    window.location.href = "/app";
  };

  return (
    <>
      <SiteHeader />
      <main className="shell" style={{ paddingBottom: 48 }}>
        <div className="card" style={{ maxWidth: 440, padding: 24 }}>
          <h1 className="display" style={{ fontSize: 36, marginTop: 0 }}>{mode === "login" ? "Sign in" : "Create account"}</h1>
          {mode === "register" && <input className="field" style={{ marginBottom: 10 }} value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" />}
          <input className="field" style={{ marginBottom: 10 }} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
          <input className="field" style={{ marginBottom: 10 }} type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" />
          {error && <p style={{ color: "var(--accent)" }}>{error}</p>}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button className="btn btn-primary" onClick={submit}>{mode === "login" ? "Sign in" : "Create account"}</button>
            <button className="btn btn-accent" onClick={demo}>Open demo workspace</button>
            <button className="btn btn-ghost" onClick={() => {
              const next = mode === "login" ? "register" : "login";
              if (next === "register") track("sign_up_started", { source_cta: "login_page" });
              setMode(next);
            }}>
              {mode === "login" ? "Need an account?" : "Have an account?"}
            </button>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
