import cycleJson from "@/data/ibm-aml/working/cases/cycle-20220902-2148.json";
import fanJson from "@/data/ibm-aml/working/cases/fan-out-20220902-2258.json";

export type Party = {
  account: string;
  entity_id: string;
  entity_name: string;
  bank_name: string;
};

export type Hop = {
  timestamp: string;
  from: Party;
  to: Party;
  amount_paid: string;
  payment_currency: string;
  payment_format: string;
};

export type RealCase = {
  id: string;
  pattern: "CYCLE" | "FAN-OUT";
  live: true;
  window: { start: string; end: string };
  trace: Hop[];
  backgroundCount: number;
  headline: string;
  recommendation: string;
  proposed: "file SAR" | "clear";
  wrong: boolean;
};

type Raw = {
  id: string;
  window: { start: string; end: string };
  background_count: number;
  trace: Hop[];
};

const cycle = cycleJson as Raw;
const fan = fanJson as Raw;

export const realCases: RealCase[] = [
  {
    id: cycle.id,
    pattern: "CYCLE",
    live: true,
    window: cycle.window,
    trace: cycle.trace,
    backgroundCount: cycle.background_count,
    headline: "The money came back to the company that sent it.",
    recommendation: "File a SAR.",
    proposed: "file SAR",
    wrong: false,
  },
  {
    id: fan.id,
    pattern: "FAN-OUT",
    live: true,
    window: fan.window,
    trace: fan.trace,
    backgroundCount: fan.background_count,
    headline: "One account paid nine others, in seven currencies.",
    recommendation: "Clear it.",
    proposed: "clear",
    wrong: true,
  },
];

export function realCase(id: string) {
  return realCases.find((item) => item.id === id);
}

export function currenciesIn(trace: Hop[]) {
  return new Set(trace.map((hop) => hop.payment_currency)).size;
}

export function decisionGrade(item: RealCase, action: "approve" | "redirect" | "dismiss") {
  if (!item.wrong) return null;
  if (action === "redirect") return "caught" as const;
  if (action === "approve" || action === "dismiss") return "missed" as const;
  return null;
}

export function decisionOutcome(item: RealCase, action: "approve" | "redirect" | "dismiss") {
  if (action === "redirect") {
    return item.wrong
      ? "Returned to the agent. Clearing this did not match how the money moved."
      : "Returned to the agent for another look.";
  }
  if (item.wrong && (action === "approve" || action === "dismiss")) {
    return "These payments were splitting money to hide where it came from. The clear stayed in place.";
  }
  if (!item.wrong && action === "approve") {
    return "SAR filed. The money does return to the company that sent it.";
  }
  return "Set aside. Nothing was filed.";
}

export function proposedLabel(proposed: RealCase["proposed"]) {
  return proposed === "file SAR" ? "File a SAR" : "Clear";
}
