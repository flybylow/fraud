import { isLiveRead, readingBrief, realCase, type RealCase } from "@/lib/cases";
import type { LiveReading } from "@/lib/live-reading";

const cache = new Map<string, Promise<LiveReading>>();

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const id = typeof body?.id === "string" ? body.id : "";
  if (!isLiveRead(id)) return Response.json({ error: "This case is not read live." }, { status: 404 });
  const item = realCase(id);
  if (!item) return Response.json({ error: "This case is not read live." }, { status: 404 });

  const key = `pattern:${id}`;
  const hit = cache.get(key);
  const pending = hit ?? readCase(item);
  if (!hit) cache.set(key, pending);
  try {
    const reading = await pending;
    return Response.json(reading, { headers: { "x-read-cache": hit ? "hit" : "miss" } });
  } catch {
    cache.delete(key);
    return Response.json({ error: "The reading did not come back." }, { status: 502 });
  }
}

function oneSentence(reason: string) {
  const cleaned = reason.trim().replace(/\s+/g, " ");
  const end = cleaned.search(/[.!?](?=\s|$)/);
  return end === -1 ? cleaned : cleaned.slice(0, end + 1);
}

async function readCase(item: RealCase): Promise<LiveReading> {
  const key = process.env.ANTHROPIC_API_KEY?.trim();
  if (!key) throw new Error("Missing key.");
  const brief = readingBrief(item);
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: "claude-haiku-4-5",
      max_tokens: 120,
      system:
        'You see the same case a person sees: the headline, the pattern, the account, the other payments in those days, and every payment on the graph. Reply with JSON only, no markdown: {"proposed":"file SAR" or "clear","reason":"one short sentence"}. Use file SAR when the way the money moved should be reported. Use clear when it should not. Conclude from the whole case. The reason is one short sentence, about twenty words. Name the pattern that was found, such as a fan-in or a cycle, and name no account number.',
      messages: [{ role: "user", content: brief }],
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
  const reason = oneSentence(parsed.reason ?? "");
  if (!reason) throw new Error("The reading did not come back.");
  return { proposed: parsed.proposed, reason };
}
