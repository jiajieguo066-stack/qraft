export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  const n = parseInt(full, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

export function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const toLin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
}

export function contrastRatio(fg: string, bg: string): number {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export type ScanCheck = {
  contrast: number;
  contrastOk: boolean;
  quietZoneOk: boolean;
  decoded: string | null;
  scannable: boolean;
};

export function evaluateStyle(opts: {
  fg: string;
  bg: string;
  quietZone: number;
  decoded: string | null;
  expected?: string;
}): ScanCheck {
  const contrast = contrastRatio(opts.fg, opts.bg);
  const contrastOk = contrast >= 3;
  const quietZoneOk = opts.quietZone >= 4;
  const scannable = Boolean(opts.decoded) && contrastOk && quietZoneOk;
  return {
    contrast: Math.round(contrast * 100) / 100,
    contrastOk,
    quietZoneOk,
    decoded: opts.decoded,
    scannable,
  };
}
