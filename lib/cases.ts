import cycleJson from "@/data/ibm-aml/working/cases/cycle-20220902-2148.json";
import fanJson from "@/data/ibm-aml/working/cases/fan-out-20220902-2258.json";
import fanInJson from "@/data/ibm-aml/working/cases/fan-in-20220901-0821.json";
import gatherJson from "@/data/ibm-aml/working/cases/gather-scatter-20220901-0353.json";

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
  pattern: "CYCLE" | "FAN-OUT" | "FAN-IN" | "GATHER-SCATTER";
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
const fanIn = fanInJson as Raw;
const gather = gatherJson as Raw;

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
  {
    id: fanIn.id,
    pattern: "FAN-IN",
    live: true,
    window: fanIn.window,
    trace: fanIn.trace,
    backgroundCount: fanIn.background_count,
    headline: "Ten accounts paid one, in dollars.",
    recommendation: "File a SAR.",
    proposed: "file SAR",
    wrong: false,
  },
  {
    id: gather.id,
    pattern: "GATHER-SCATTER",
    live: true,
    window: gather.window,
    trace: gather.trace,
    backgroundCount: gather.background_count,
    headline: "Two accounts paid one, then the money went back out.",
    recommendation: "File a SAR.",
    proposed: "file SAR",
    wrong: false,
  },
];

export function realCase(id: string) {
  return realCases.find((item) => item.id === id);
}

export function currenciesIn(trace: Hop[]) {
  return new Set(trace.map((hop) => hop.payment_currency)).size;
}

type DecisionAction = "approve" | "redirect" | "dismiss" | "file" | "clear";

export function decisionLine(item: RealCase, action?: DecisionAction) {
  if (action === "file" || (action === "approve" && item.proposed === "file SAR") || (!action && item.proposed === "file SAR")) {
    return "Suspicious activity report.";
  }
  if (action === "clear" || action === "approve" || action === "dismiss") return "Not suspicious.";
  return item.proposed === "file SAR" ? "Suspicious activity report." : "Not suspicious.";
}

export function decisionGrade(item: RealCase, action: DecisionAction) {
  if (!item.wrong) return null;
  if (action === "redirect" || action === "file" || action === "clear") return "caught" as const;
  if (action === "approve" || action === "dismiss") return "missed" as const;
  return null;
}

export function decisionOutcome(item: RealCase, action: DecisionAction) {
  if (action === "clear") {
    return item.wrong
      ? "Cleared. The report did not match how the money moved."
      : "Cleared. No SAR was filed.";
  }
  if (action === "file") {
    return item.wrong
      ? "SAR filed. These payments were splitting money to hide where it came from."
      : "SAR filed.";
  }
  if (action === "redirect") {
    return item.wrong
      ? "Returned to the agent. Clearing this did not match how the money moved."
      : "Returned to the agent for another look.";
  }
  if (item.wrong && (action === "approve" || action === "dismiss")) {
    return "These payments were splitting money to hide where it came from. The clear stayed in place.";
  }
  if (!item.wrong && action === "approve") {
    if (item.pattern === "FAN-OUT") return "SAR filed. One account did pay the others.";
    if (item.pattern === "FAN-IN") return "SAR filed. Ten accounts did pay this one.";
    if (item.pattern === "GATHER-SCATTER") return "SAR filed. The money came in, then went back out.";
    return "SAR filed. The money does return to the account that sent it.";
  }
  return "Set aside. Nothing was filed.";
}
