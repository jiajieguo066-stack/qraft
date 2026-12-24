import qrPack from "@/data/pseo/qr-pages.json";
import barcodePack from "@/data/pseo/barcode-pages.json";
import { pseoPackSchema, type PseoPage } from "@/data/pseo/schema";
import { barcodeFormats, type BarcodeFormat } from "@/config/brand";

const qrParsed = pseoPackSchema.parse(qrPack);
const barcodeParsed = pseoPackSchema.parse(barcodePack);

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

export function barcodeFormatFromSlug(slug: string): BarcodeFormat | null {
  const page = getBarcodePseoPage(slug);
  const format = page?.generator.barcode_format;
  if (format && (barcodeFormats as readonly string[]).includes(format)) return format as BarcodeFormat;
  return null;
}

export function pseoLastmod(pages: PseoPage[]): string {
  return pages.map((page) => page.updated_at).sort().at(-1) || new Date().toISOString().slice(0, 10);
}

export const qrPseoSlugs = qrParsed.pages.map((page) => page.slug);
export const barcodePseoSlugs = barcodeParsed.pages.map((page) => page.slug);
