import { llmsTxt } from "@/lib/llms";

export async function GET() {
  return new Response(llmsTxt(), {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
