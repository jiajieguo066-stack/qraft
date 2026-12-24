import bwipjs from "bwip-js";
import type { BarcodeFormat } from "@/config/brand";

const map: Record<string, string> = {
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
  ISBN: "isbn",
  GS1_128: "gs1-128",
  DATAMATRIX: "datamatrix",
  PDF417: "pdf417",
  "gs1-128": "gs1-128",
  datamatrix: "datamatrix",
  pdf417: "pdf417",
  isbn: "isbn",
  upca: "upca",
  ean13: "ean13",
  code128: "code128",
  code39: "code39",
  itf14: "itf14",
  rationalizedCodabar: "rationalizedCodabar",
};

export const PUBLIC_BARCODE_DEFAULTS: Record<string, string> = {
  "upc-a": "042100005264",
  "ean-13": "5901234123457",
  "code-128": "HARBOR-CRATE-08",
  "code-39": "QRAFT-39",
  isbn: "9780143127741",
  "gs1-128": "(01)09501101530003(17)271231",
  "data-matrix": "Qraft Data Matrix",
  pdf417: "Qraft PDF417 barcode",
  "itf-14": "10012345000017",
  codabar: "A123456A",
};

export function resolveBcid(formatOrBcid: string): string {
  return map[formatOrBcid] || formatOrBcid;
}

export async function renderBarcodeSvg(format: BarcodeFormat | string, value: string, bcidOverride?: string) {
  let bcid = resolveBcid(bcidOverride || format);
  const digits = value.replace(/[-\s]/g, "");
  if ((bcid === "isbn" || format === "ISBN" || format === "isbn") && /^(978|979)\d{10}$/.test(digits)) {
    bcid = "ean13";
  }
  const options: Record<string, unknown> = {
    bcid,
    text: value,
    scale: 3,
    height: bcid === "datamatrix" || bcid === "pdf417" ? 12 : 12,
    includetext: bcid !== "datamatrix" && bcid !== "pdf417",
    textxalign: "center",
  };
  if (bcid === "gs1-128") {
    options.parsefnc = true;
  }
  const svg = bwipjs.toSVG(options as Parameters<typeof bwipjs.toSVG>[0]);
  return svg;
}

export function validateBarcode(format: BarcodeFormat | string, value: string): string | null {
  const v = value.trim();
  if (!v) return "Value is required";
  if ((format === "EAN13" || format === "ean13") && !/^\d{12,13}$/.test(v)) return "EAN13 needs 12 or 13 digits";
  if (format === "ISBN" || format === "isbn") {
    const digits = v.replace(/[-\s]/g, "");
    if (!/^(978|979)\d{10}$/.test(digits) && !/^\d{9}[\dXx]$/.test(digits)) {
      return "ISBN needs a 13-digit 978/979 ISBN-13 or a 10-digit ISBN-10";
    }
  }
  if (format === "EAN8" && !/^\d{7,8}$/.test(v)) return "EAN8 needs 7 or 8 digits";
  if ((format === "UPC" || format === "upca") && !/^\d{11,12}$/.test(v)) return "UPC needs 11 or 12 digits";
  if ((format === "ITF14" || format === "itf14") && !/^\d{13,14}$/.test(v)) return "ITF14 needs 13 or 14 digits";
  if (format === "pharmacode" && !/^\d+$/.test(v)) return "Pharmacode needs digits";
  return null;
}
