import QRCode from "qrcode";
import { siteUrl } from "@/lib/site-url";

export type EccLevel = "L" | "M" | "Q" | "H";

export type QrMatrix = {
  size: number;
  modules: boolean[][];
  version: number;
};

export function createMatrix(text: string, ecc: EccLevel = "M"): QrMatrix {
  const qr = QRCode.create(text || siteUrl(), { errorCorrectionLevel: ecc });
  const size = qr.modules.size;
  const modules: boolean[][] = [];
  for (let y = 0; y < size; y++) {
    const row: boolean[] = [];
    for (let x = 0; x < size; x++) {
      row.push(Boolean(qr.modules.get(x, y)));
    }
    modules.push(row);
  }
  return { size, modules, version: qr.version };
}

export function isFinder(x: number, y: number, size: number): boolean {
  const inTopLeft = x < 7 && y < 7;
  const inTopRight = x >= size - 7 && y < 7;
  const inBottomLeft = x < 7 && y >= size - 7;
  return inTopLeft || inTopRight || inBottomLeft;
}

export function isFinderCore(x: number, y: number, size: number): boolean {
  const cores = [
    [0, 0],
    [size - 7, 0],
    [0, size - 7],
  ];
  return cores.some(([ox, oy]) => x >= ox && x < ox + 7 && y >= oy && y < oy + 7);
}
