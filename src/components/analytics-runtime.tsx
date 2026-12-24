"use client";

import { useEffect } from "react";
import { loadAnalyticsScripts, track } from "@/lib/analytics";

export function AnalyticsRuntime() {
  useEffect(() => {
    const consent = localStorage.getItem("qraft_cookies");
    if (consent === "all") loadAnalyticsScripts();
    const params = new URLSearchParams(window.location.search);
    const ref = params.get("ref") || params.get("via");
    if (ref && ref !== "widget") {
      document.cookie = `qraft_ref=${encodeURIComponent(ref)}; Max-Age=${90 * 86400}; Path=/; SameSite=Lax`;
      if (consent === "all") track("affiliate_link_landed", { affiliate_id: ref });
    }
  }, []);
  return null;
}
