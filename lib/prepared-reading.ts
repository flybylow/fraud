import { patternFound, type RealCase } from "@/lib/cases";
import type { LiveReading } from "@/lib/live-reading";

export function preparedReading(item: RealCase): LiveReading {
  const name = patternFound(item.pattern).name.toLowerCase();
  const fact = item.headline.replace(/\.$/, "");
  const lead = fact.charAt(0).toLowerCase() + fact.slice(1);
  const reason =
    item.proposed === "file SAR"
      ? `A ${name} should be reported: ${lead}.`
      : `A ${name} looks ordinary: ${lead}.`;
  return { proposed: item.proposed, reason };
}
