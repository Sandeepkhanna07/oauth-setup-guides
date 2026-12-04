import { NextRequest } from "next/server";
import { checkInput, slugify } from "@/lib/validate";
import { checkRate, begin, end } from "@/lib/limits";
import { getGuide, saveGuide } from "@/lib/store";
import { research } from "@/lib/research";

export const maxDuration = 300;

export async function POST(req: NextRequest) {
  const enc = new TextEncoder();
  const body = await req.json().catch(() => ({}));
  const input = checkInput((body as any).query);
  const send = (c: ReadableStreamDefaultController, o: object) => c.enqueue(enc.encode(JSON.stringify(o) + "\n"));
  if (!input.ok) return new Response(JSON.stringify({ type: "error", error: input.error }) + "\n", { status: 400 });
  if (!process.env.GEMINI_API_KEY || !process.env.TAVILY_API_KEY)
    return new Response(JSON.stringify({ type: "error", error: "The generator is not configured yet." }) + "\n", { status: 503 });

  // Cached guides cost nothing: serve them before rate limiting.
  const cached = await getGuide(slugify(input.name));
  if (cached) return new Response(JSON.stringify({ type: "done", slug: cached.slug, cached: true }) + "\n");

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const rate = checkRate(ip);
  if (!rate.ok) return new Response(JSON.stringify({ type: "error", error: rate.error }) + "\n", { status: 429 });

  begin();
  const stream = new ReadableStream({
    async start(c) {
      try {
        const prog = (m: string) => send(c, { type: "progress", message: m });
        let g;
        try { g = await research(input.name, input.domain, prog); }
        catch (first) {
          console.error("generate attempt 1 failed", (first as Error).message);
          prog("That attempt failed, trying once more...");
          g = await research(input.name, input.domain, prog);
        }
        await saveGuide(g);
        send(c, { type: "done", slug: g.slug });
      } catch (e) {
        send(c, { type: "error", error: "Could not generate this guide right now. Try again in a minute." });
        console.error("generate failed", (e as Error).message);
      } finally { end(); c.close(); }
    },
  });
  return new Response(stream, { headers: { "content-type": "application/x-ndjson", "cache-control": "no-store" } });
}
