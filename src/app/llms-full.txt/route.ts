import { llmsFullTxt } from "@/lib/llms";

export async function GET() {
  return new Response(llmsFullTxt(), {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
