import { cookies, headers } from "next/headers";
import { resolveLocale } from "./i18n";
import type { Locale } from "@/config/brand";

export async function getRequestLocale(): Promise<Locale> {
  const h = await headers();
  const path = h.get("next-url") || h.get("x-invoke-path") || "";
  const maybe = path.split("/").filter(Boolean)[0];
  if (maybe && ["es", "fr", "de", "ja", "zh"].includes(maybe)) return resolveLocale(maybe);
  const jar = await cookies();
  return resolveLocale(jar.get("qraft_lang")?.value);
}

export async function getOrigin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") || h.get("host") || "localhost:3000";
  const proto = h.get("x-forwarded-proto") || "http";
  return `${proto}://${host}`;
}

export function clientIp(req: Request) {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]?.trim() || null;
  return req.headers.get("x-real-ip");
}
