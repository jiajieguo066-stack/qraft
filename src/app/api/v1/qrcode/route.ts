import { NextResponse } from "next/server";
import { brand } from "@/config/brand";
import { execute, newId, nowUtc } from "@/lib/db";
import { renderQr } from "@/lib/qr/render";
import { defaultStyle } from "@/lib/qr/style";
import { getWorkspaceByApiKey } from "@/lib/workspace";

export async function POST(req: Request) {
  const key = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") || req.headers.get("x-api-key");
  if (!key) return NextResponse.json({ error: "Missing API key" }, { status: 401 });
  const ws = await getWorkspaceByApiKey(key);
  if (!ws) return NextResponse.json({ error: "Invalid API key" }, { status: 401 });

  const body = await req.json();
  const mode = body.mode === "ai" || body.mode === "image" ? body.mode : "custom";
  const cost = brand.pricing.apiCreditCost[mode as "custom" | "image" | "ai"];
  if (ws.api_credits < cost) return NextResponse.json({ error: "Insufficient API credits", credits: ws.api_credits }, { status: 402 });

  const payload = String(body.data || body.url || body.text || "");
  if (!payload) return NextResponse.json({ error: "data is required" }, { status: 400 });

  const rendered = renderQr(payload, {
    ...defaultStyle,
    ...(body.style || {}),
    aiStyle: mode === "ai" ? body.stylePreset || "watercolor" : undefined,
    frame: body.frame ?? false,
    caption: body.caption || "",
  }, 640);

  await execute("UPDATE workspaces SET api_credits = api_credits - ? WHERE id = ?", [cost, ws.id]);
  await execute("INSERT INTO api_usage (id, workspace_id, mode, credits, created_at) VALUES (?, ?, ?, ?, ?)", [
    newId("api_"),
    ws.id,
    mode,
    cost,
    nowUtc(),
  ]);

  const format = body.format === "svg" ? "svg" : "png";
  return NextResponse.json({
    mode,
    creditsCharged: cost,
    creditsRemaining: ws.api_credits - cost,
    format,
    dataUrl: format === "svg" ? `data:image/svg+xml;base64,${Buffer.from(rendered.svg).toString("base64")}` : rendered.pngDataUrl,
    svg: rendered.svg,
    metadata: { payload, width: rendered.width, height: rendered.height },
  });
}
