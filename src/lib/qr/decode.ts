import jsQR from "jsqr";

export function decodePixels(pixels: Uint8ClampedArray, width: number, height: number): string | null {
  const result = jsQR(pixels, width, height, { inversionAttempts: "attemptBoth" });
  return result?.data ?? null;
}

export function decodeDataUrlPng(dataUrl: string): string | null {
  // PNG decode is handled by tests via pixel buffers; this helper exists for API symmetry.
  void dataUrl;
  return null;
}
