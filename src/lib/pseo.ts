import qrPack from "@/data/pseo/qr-pages.json";
import barcodePack from "@/data/pseo/barcode-pages.json";
import { pseoPackSchema, type PseoPage } from "@/data/pseo/schema";

const qrParsed = pseoPackSchema.parse(qrPack);
const barcodeParsed = pseoPackSchema.parse(barcodePack);

export const QR_ALIAS_REDIRECTS = [
  { from: "/qr-code-generator/restaurant-menu", to: "/qr-code-generator/menu" },
  { from: "/qr-code-generator/google-reviews", to: "/qr-code-generator/google-review" },
] as const;

export function listQrPseoPages(opts?: { indexableOnly?: boolean }): PseoPage[] {
  const pages = qrParsed.pages;
  return opts?.indexableOnly ? pages.filter((page) => page.quality_status === "indexable") : pages;
}

export function listBarcodePseoPages(opts?: { indexableOnly?: boolean }): PseoPage[] {
  const pages = barcodeParsed.pages;
  return opts?.indexableOnly ? pages.filter((page) => page.quality_status === "indexable") : pages;
}

export function getQrPseoPage(slug: string): PseoPage | null {
  return qrParsed.pages.find((page) => page.slug === slug) || null;
}

export function getBarcodePseoPage(slug: string): PseoPage | null {
  const normalized = slug.toLowerCase();
  return barcodeParsed.pages.find((page) => page.slug === normalized) || null;
}

export function barcodeBcidFromPage(page: PseoPage): string {
  const raw = page.generator.default_fields?.bwip_bcid || page.generator.barcode_format || "code128";
  if (raw.includes("isbn")) return "isbn";
  if (raw === "gs1-128") return "gs1-128";
  if (raw === "datamatrix" || raw === "data-matrix") return "datamatrix";
  if (raw === "pdf417") return "pdf417";
  return raw;
}

export function pseoLastmod(pages: PseoPage[]): string {
  return pages.map((page) => page.updated_at).sort().at(-1) || new Date().toISOString().slice(0, 10);
}

export const qrPseoSlugs = qrParsed.pages.map((page) => page.slug);
export const barcodePseoSlugs = barcodeParsed.pages.map((page) => page.slug);
