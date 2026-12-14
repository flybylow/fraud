import { liveReadId, realCase, type RealCase } from "@/lib/cases";
import type { LiveReading } from "@/lib/live-reading";

const cache = new Map<string, Promise<LiveReading>>();

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const id = typeof body?.id === "string" ? body.id : "";
  if (id !== liveReadId) return Response.json({ error: "This case is not read live." }, { status: 404 });
  const item = realCase(id);
  if (!item) return Response.json({ error: "This case is not read live." }, { status: 404 });

  const hit = cache.get(id);
  const pending = hit ?? readCase(item);
  if (!hit) cache.set(id, pending);
  try {
    const reading = await pending;
    return Response.json(reading, { headers: { "x-read-cache": hit ? "hit" : "miss" } });
  } catch {
    cache.delete(id);
    return Response.json({ error: "The reading did not come back." }, { status: 502 });
  }
}

async function readCase(item: RealCase): Promise<LiveReading> {
  const key = process.env.ANTHROPIC_API_KEY?.trim();
  if (!key) throw new Error("Missing key.");
  const payments = item.trace
    .map((hop, index) => {
      return `${index + 1}. ${hop.timestamp}: ${hop.from.entity_name} at ${hop.from.bank_name} paid ${hop.amount_paid} ${hop.payment_currency} to ${hop.to.entity_name} at ${hop.to.bank_name}.`;
    })
    .join("\n");
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: "claude-haiku-4-5",
      max_tokens: 180,
      system:
        'You read one list of payments. Reply with JSON only, no markdown: {"proposed":"file SAR" or "clear","reason":"one short sentence"}. Use file SAR when the way the money moved should be reported. Use clear when it should not. The reason is plain, one sentence, and names no account number.',
      messages: [{ role: "user", content: payments }],
    }),
  });
  if (!response.ok) throw new Error("The reading did not come back.");
  const payload = (await response.json()) as { content?: { text?: string }[] };
  const text = payload.content?.map((block) => block.text ?? "").join("") ?? "";
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("The reading did not come back.");
  const parsed = JSON.parse(text.slice(start, end + 1)) as Partial<LiveReading>;
  if (parsed.proposed !== "file SAR" && parsed.proposed !== "clear") throw new Error("The reading did not come back.");
  const reason = parsed.reason?.trim().replace(/\s+/g, " ");
  if (!reason) throw new Error("The reading did not come back.");
  return { proposed: parsed.proposed, reason: reason.slice(0, 280) };
}
