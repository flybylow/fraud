export type LiveReading = {
  proposed: "file SAR" | "clear";
  reason: string;
};

const saved = new Map<string, LiveReading>();
const inflight = new Map<string, Promise<LiveReading>>();

export function cachedReading(id: string) {
  return saved.get(id);
}

export function forgetReading(id: string) {
  saved.delete(id);
  inflight.delete(id);
}

export function loadReading(id: string) {
  const hit = saved.get(id);
  if (hit) return Promise.resolve(hit);
  const pending = inflight.get(id);
  if (pending) return pending;
  const request = fetch("/api/read", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ id }),
  })
    .then(async (response) => {
      if (!response.ok) throw new Error("The reading did not come back.");
      const body = (await response.json()) as Partial<LiveReading>;
      if (body.proposed !== "file SAR" && body.proposed !== "clear") throw new Error("The reading did not come back.");
      if (!body.reason?.trim()) throw new Error("The reading did not come back.");
      const reading = { proposed: body.proposed, reason: body.reason.trim() };
      saved.set(id, reading);
      return reading;
    })
    .finally(() => {
      inflight.delete(id);
    });
  inflight.set(id, request);
  return request;
}
