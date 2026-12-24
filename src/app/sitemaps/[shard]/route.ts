import { shardXml } from "@/lib/sitemap";

export async function GET(_: Request, { params }: { params: Promise<{ shard: string }> }) {
  const { shard } = await params;
  const xml = shardXml(shard);
  if (!xml) return new Response("Not found", { status: 404 });
  return new Response(xml, {
    headers: { "content-type": "application/xml; charset=utf-8" },
  });
}
