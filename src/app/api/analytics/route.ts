import { NextResponse } from "next/server";
import { requireWorkspace } from "@/lib/api-auth";
import { analyticsCsv, analyticsSummary } from "@/lib/scan-analytics";

export async function GET(req: Request) {
  const auth = await requireWorkspace();
  if ("error" in auth) return auth.error;
  const url = new URL(req.url);
  if (url.searchParams.get("format") === "csv") {
    return new NextResponse(await analyticsCsv(auth.workspace.id), {
      headers: { "content-type": "text/csv", "content-disposition": "attachment; filename=qraft-analytics.csv" },
    });
  }
  return NextResponse.json(await analyticsSummary(auth.workspace.id));
}
