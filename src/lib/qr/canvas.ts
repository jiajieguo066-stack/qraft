import { createMatrix, isFinder, type EccLevel } from "./matrix";
import type { QrStyle } from "./style";
import { defaultStyle } from "./style";
import { siteUrl } from "@/lib/site-url";

export type CanvasStyle = QrStyle & {
  logoImage?: CanvasImageSource | null;
  imageElement?: CanvasImageSource | null;
};

export function drawQrToCanvas(canvas: HTMLCanvasElement, payload: string, styleInput: Partial<CanvasStyle> = {}, size = 720) {
  const style: CanvasStyle = { ...defaultStyle, ...styleInput };
  const matrix = createMatrix(payload || siteUrl(), style.ecc as EccLevel);
  const quiet = Math.max(style.quietZone, 4);
  const modules = matrix.size + quiet * 2;
  const framePad = style.frame ? Math.round(size * 0.08) : 0;
  const captionH = style.frame && style.caption ? Math.round(size * 0.1) : 0;
  canvas.width = size;
  canvas.height = size + captionH;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  if (style.transparent) ctx.clearRect(0, 0, canvas.width, canvas.height);
  else {
    ctx.fillStyle = style.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  if (style.aiStyle) paintAi(ctx, canvas.width, canvas.height, style);
  if (style.imageElement) paintImage(ctx, canvas.width, size, style);

  const qrSize = size - framePad * 2;
  const cell = qrSize / modules;
  const ox = framePad;
  const oy = framePad;

  if (style.aiStyle || style.imageElement) {
    ctx.fillStyle = style.bg;
    roundRect(ctx, ox - 10, oy - 10, qrSize + 20, qrSize + 20, 24);
    ctx.fill();
  }

  if (style.frame) {
    ctx.strokeStyle = style.fg;
    ctx.lineWidth = 6;
    roundRect(ctx, 12, 12, size - 24, size - 24, 28);
    ctx.stroke();
  }

  const gradient = style.gradientTo ? ctx.createLinearGradient(ox, oy, ox + qrSize, oy + qrSize) : null;
  if (gradient && style.gradientTo) {
    gradient.addColorStop(0, style.fg);
    gradient.addColorStop(1, style.gradientTo);
  }
  ctx.fillStyle = gradient || style.fg;

  for (let y = 0; y < matrix.size; y++) {
    for (let x = 0; x < matrix.size; x++) {
      if (!matrix.modules[y][x] || isFinder(x, y, matrix.size)) continue;
      const px = ox + (x + quiet) * cell;
      const py = oy + (y + quiet) * cell;
      drawModule(ctx, px, py, cell, style);
    }
  }

  drawEye(ctx, ox + quiet * cell, oy + quiet * cell, cell, style);
  drawEye(ctx, ox + (quiet + matrix.size - 7) * cell, oy + quiet * cell, cell, style);
  drawEye(ctx, ox + quiet * cell, oy + (quiet + matrix.size - 7) * cell, cell, style);

  if (style.logoImage) {
    const logo = qrSize * 0.18;
    const lx = ox + qrSize / 2 - logo / 2;
    const ly = oy + qrSize / 2 - logo / 2;
    ctx.fillStyle = style.transparent ? "#fff" : style.bg;
    roundRect(ctx, lx - 8, ly - 8, logo + 16, logo + 16, 16);
    ctx.fill();
    ctx.drawImage(style.logoImage, lx, ly, logo, logo);
  }

  if (style.frame && style.caption) {
    ctx.fillStyle = style.fg;
    ctx.font = `700 ${Math.round(captionH * 0.34)}px ui-sans-serif, system-ui`;
    ctx.textAlign = "center";
    ctx.letterSpacing = "0.18em";
    ctx.fillText(style.caption.toUpperCase(), size / 2, size + captionH * 0.62);
  }
}

function drawModule(ctx: CanvasRenderingContext2D, x: number, y: number, cell: number, style: CanvasStyle) {
  if (style.aiStyle || style.imageElement) {
    ctx.fillRect(x, y, cell + 0.4, cell + 0.4);
    return;
  }
  const pad = cell * 0.06;
  const s = cell - pad * 2;
  switch (style.dots) {
    case "dots":
      ctx.beginPath();
      ctx.arc(x + cell / 2, y + cell / 2, cell * 0.46, 0, Math.PI * 2);
      ctx.fill();
      break;
    case "rounded":
      roundRect(ctx, x + pad, y + pad, s, s, s * 0.35);
      ctx.fill();
      break;
    case "classy":
      roundRect(ctx, x + pad, y + pad, s, s, s * 0.16);
      ctx.fill();
      break;
    case "diamond": {
      ctx.save();
      ctx.translate(x + cell / 2, y + cell / 2);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-cell * 0.36, -cell * 0.36, cell * 0.72, cell * 0.72);
      ctx.restore();
      ctx.fillRect(x + cell * 0.22, y + cell * 0.22, cell * 0.56, cell * 0.56);
      break;
    }
    default:
      ctx.fillRect(x, y, cell + 0.3, cell + 0.3);
  }
}

function drawEye(ctx: CanvasRenderingContext2D, x: number, y: number, cell: number, style: CanvasStyle) {
  const outer = cell * 7;
  ctx.fillStyle = style.fg;
  if (style.eyes === "circle") {
    ctx.beginPath();
    ctx.arc(x + outer / 2, y + outer / 2, outer / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = style.transparent ? "#fff" : style.bg;
    ctx.beginPath();
    ctx.arc(x + outer / 2, y + outer / 2, cell * 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = style.fg;
    ctx.beginPath();
    ctx.arc(x + outer / 2, y + outer / 2, cell * 1.5, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  const r = style.eyes === "square" ? 0 : style.eyes === "leaf" ? cell * 2.1 : cell * 1.3;
  roundRect(ctx, x, y, outer, outer, r);
  ctx.fill();
  ctx.fillStyle = style.transparent ? "#fff" : style.bg;
  roundRect(ctx, x + cell, y + cell, cell * 5, cell * 5, Math.max(0, r - cell));
  ctx.fill();
  ctx.fillStyle = style.fg;
  roundRect(ctx, x + cell * 2, y + cell * 2, cell * 3, cell * 3, Math.max(0, r - cell));
  ctx.fill();
}

function paintAi(ctx: CanvasRenderingContext2D, w: number, h: number, style: CanvasStyle) {
  if (style.aiStyle === "cyberpunk") {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#FFF4D6");
    g.addColorStop(1, "#FFD0B0");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(255,90,54,0.22)";
    ctx.beginPath();
    ctx.arc(w * 0.2, h * 0.18, w * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(245,197,66,0.35)";
    ctx.beginPath();
    ctx.arc(w * 0.82, h * 0.72, w * 0.24, 0, Math.PI * 2);
    ctx.fill();
  } else if (style.aiStyle === "sunset") {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#FFEDD5");
    g.addColorStop(0.55, "#FB7185");
    g.addColorStop(1, "#4338CA");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  } else if (style.aiStyle === "bauhaus") {
    ctx.fillStyle = style.bg;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#DC2626";
    ctx.fillRect(0, 0, w * 0.22, h * 0.22);
    ctx.fillStyle = "#FACC15";
    ctx.beginPath();
    ctx.arc(w * 0.8, h * 0.2, w * 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2563EB";
    ctx.fillRect(w * 0.78, h * 0.7, w * 0.22, h * 0.3);
  } else if (style.aiStyle === "gold") {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#FFF8E7");
    g.addColorStop(1, "#F3D48A");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  } else if (style.aiStyle === "botanical") {
    ctx.fillStyle = style.bg;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(31,58,46,0.18)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 18; i++) {
      ctx.beginPath();
      ctx.moveTo(w * 0.1, h * (i / 18));
      ctx.bezierCurveTo(w * 0.4, h * (i / 18) - 40, w * 0.6, h * (i / 18) + 40, w * 0.9, h * (i / 18));
      ctx.stroke();
    }
  } else if (style.aiStyle === "watercolor") {
    ctx.fillStyle = style.bg;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(244,114,82,0.18)";
    ctx.beginPath();
    ctx.arc(w * 0.3, h * 0.3, w * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(79,70,229,0.14)";
    ctx.beginPath();
    ctx.arc(w * 0.7, h * 0.65, w * 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintImage(ctx: CanvasRenderingContext2D, w: number, h: number, style: CanvasStyle) {
  if (!style.imageElement) return;
  ctx.save();
  ctx.globalAlpha = style.imageOpacity ?? 0.35;
  ctx.filter = `contrast(${style.imageContrast ?? 1.15})`;
  const scale = style.imageScale ?? 1;
  const dw = w * scale;
  const dh = h * scale;
  ctx.drawImage(style.imageElement, (w - dw) / 2, (h - dh) / 2, dw, dh);
  ctx.restore();
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}
