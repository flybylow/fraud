import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import type { LiveReading } from "@/lib/live-reading";

const dir = path.join(process.cwd(), "data", "readings");

function fileFor(id: string) {
  return path.join(dir, `${id}.json`);
}

export async function loadStoredReading(id: string): Promise<LiveReading | null> {
  try {
    const raw = await readFile(fileFor(id), "utf8");
    const body = JSON.parse(raw) as Partial<LiveReading>;
    if (body.proposed !== "file SAR" && body.proposed !== "clear") return null;
    const reason = body.reason?.trim();
    if (!reason) return null;
    return { proposed: body.proposed, reason };
  } catch {
    return null;
  }
}

export async function saveStoredReading(id: string, reading: LiveReading) {
  try {
    await mkdir(dir, { recursive: true });
    await writeFile(fileFor(id), `${JSON.stringify(reading, null, 2)}\n`, "utf8");
  } catch {
    // Serverless or read-only deploys may not allow writes; memory + committed files still work.
  }
}
