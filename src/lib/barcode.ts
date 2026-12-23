import bwipjs from "bwip-js";
import type { BarcodeFormat } from "@/config/brand";

const map: Record<BarcodeFormat, string> = {
  CODE128: "code128",
  EAN13: "ean13",
  EAN8: "ean8",
  UPC: "upca",
  CODE39: "code39",
  ITF14: "itf14",
  MSI: "msi",
  pharmacode: "pharmacode",
  codabar: "rationalizedCodabar",
  CODE128B: "code128",
};

export async function renderBarcodeSvg(format: BarcodeFormat, value: string) {
  const bcid = map[format];
  const text = format === "CODE128B" ? value : value;
  const svg = bwipjs.toSVG({
    bcid,
    text,
    scale: 3,
    height: 12,
    includetext: true,
    textxalign: "center",
  });
  return svg;
}

export function validateBarcode(format: BarcodeFormat, value: string): string | null {
  const v = value.trim();
  if (!v) return "Value is required";
  if (format === "EAN13" && !/^\d{12,13}$/.test(v)) return "EAN13 needs 12 or 13 digits";
  if (format === "EAN8" && !/^\d{7,8}$/.test(v)) return "EAN8 needs 7 or 8 digits";
  if (format === "UPC" && !/^\d{11,12}$/.test(v)) return "UPC needs 11 or 12 digits";
  if (format === "ITF14" && !/^\d{13,14}$/.test(v)) return "ITF14 needs 13 or 14 digits";
  if (format === "pharmacode" && !/^\d+$/.test(v)) return "Pharmacode needs digits";
  return null;
}
