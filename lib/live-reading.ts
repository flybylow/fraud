export type LiveReading = {
  proposed: "file SAR" | "clear";
  reason: string;
};

export type ReadSource = "live" | "cache" | "prepared";

export type LoadedReading = LiveReading & { source: ReadSource };

const saved = new Map<string, LoadedReading>();
const inflight = new Map<string, Promise<LoadedReading>>();

export function cachedReading(id: string) {
  return saved.get(id);
}

export function forgetReading(id: string) {
  saved.delete(id);
  inflight.delete(id);
}

export function loadReading(id: string, refresh = false) {
  if (!refresh) {
    const hit = saved.get(id);
    if (hit) return Promise.resolve(hit);
    const pending = inflight.get(id);
    if (pending) return pending;
  } else {
    saved.delete(id);
    inflight.delete(id);
  }

  const request = fetch("/api/read", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ id, refresh }),
  })
    .then(async (response) => {
      if (!response.ok) throw new Error("The reading did not come back.");
      const body = (await response.json()) as Partial<LiveReading> & { source?: string };
      if (body.proposed !== "file SAR" && body.proposed !== "clear") throw new Error("The reading did not come back.");
      if (!body.reason?.trim()) throw new Error("The reading did not come back.");
      const source: ReadSource = body.source === "cache" ? "cache" : "live";
      const reading: LoadedReading = {
        proposed: body.proposed,
        reason: body.reason.trim(),
        source,
      };
      saved.set(id, reading);
      return reading;
    })
    .finally(() => {
      inflight.delete(id);
    });
  inflight.set(id, request);
  return request;
}
