import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { prompt, style } = await req.json();
  const endpoint = process.env.IMAGE_GEN_API_URL;
  const key = process.env.IMAGE_GEN_API_KEY;
  if (endpoint && key) {
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
        body: JSON.stringify({ prompt, style }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.imageDataUrl || data.url) {
          return NextResponse.json({ imageDataUrl: data.imageDataUrl || data.url, source: "api" });
        }
      }
    } catch {
      // Fall through to procedural art.
    }
  }
  return NextResponse.json({ imageDataUrl: null, source: "procedural", prompt, style });
}
