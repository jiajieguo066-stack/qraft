import { notFound } from "next/navigation";
import { getDb } from "@/lib/db";
import { HostedPage } from "@/components/hosted-page";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const qr = getDb().prepare("SELECT * FROM qr_codes WHERE slug = ?").get(slug) as
    | { id: string; name: string; qr_type: string; hosted_json: string | null; destination_url: string | null }
    | undefined;
  if (!qr) notFound();
  const hosted = qr.hosted_json ? JSON.parse(qr.hosted_json) : {};
  return <HostedPage slug={slug} type={qr.qr_type} name={qr.name} hosted={hosted} destination={qr.destination_url} qrId={qr.id} />;
}
