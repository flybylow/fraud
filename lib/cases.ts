import cycleJson from "@/data/ibm-aml/working/cases/cycle-20220902-2148.json";
import fanJson from "@/data/ibm-aml/working/cases/fan-out-20220902-2258.json";
import fanWideJson from "@/data/ibm-aml/working/cases/fan-out-20220901-0006.json";
import fanInJson from "@/data/ibm-aml/working/cases/fan-in-20220901-0821.json";
import gatherJson from "@/data/ibm-aml/working/cases/gather-scatter-20220901-0353.json";
import settledFanJson from "@/data/ibm-aml/working/cases/fan-out-20220901-0150.json";
import settledFanInJson from "@/data/ibm-aml/working/cases/fan-in-20220901-0447.json";
import settledCycleJson from "@/data/ibm-aml/working/cases/cycle-20220901-0906.json";
import settledFanFourJson from "@/data/ibm-aml/working/cases/fan-out-20220902-0524.json";
import settledFanMixJson from "@/data/ibm-aml/working/cases/fan-out-20220904-0804.json";
import settledFanPoundJson from "@/data/ibm-aml/working/cases/fan-out-20220904-1841.json";
import settledFanInThreeJson from "@/data/ibm-aml/working/cases/fan-in-20220901-2226.json";
import settledFanInFiveJson from "@/data/ibm-aml/working/cases/fan-in-20220903-1721.json";
import settledCycleYuanJson from "@/data/ibm-aml/working/cases/cycle-20220901-1319.json";
import settledCycleCanadaJson from "@/data/ibm-aml/working/cases/cycle-20220901-1815.json";
import settledCycleSpainJson from "@/data/ibm-aml/working/cases/cycle-20220902-1258.json";
import settledGatherJson from "@/data/ibm-aml/working/cases/gather-scatter-20220901-0004.json";
import scatterJson from "@/data/ibm-aml/working/cases/scatter-gather-20220903-0047.json";
import stackJson from "@/data/ibm-aml/working/cases/stack-20220906-1323.json";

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

export type Pattern = "CYCLE" | "FAN-OUT" | "FAN-IN" | "GATHER-SCATTER" | "SCATTER-GATHER" | "STACK";

export type RealCase = {
  id: string;
  pattern: Pattern;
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
const fanWide = fanWideJson as Raw;
const fanIn = fanInJson as Raw;
const gather = gatherJson as Raw;
const settledFan = settledFanJson as Raw;
const settledFanIn = settledFanInJson as Raw;
const settledCycle = settledCycleJson as Raw;
const settledFanFour = settledFanFourJson as Raw;
const settledFanMix = settledFanMixJson as Raw;
const settledFanPound = settledFanPoundJson as Raw;
const settledFanInThree = settledFanInThreeJson as Raw;
const settledFanInFive = settledFanInFiveJson as Raw;
const settledCycleYuan = settledCycleYuanJson as Raw;
const settledCycleCanada = settledCycleCanadaJson as Raw;
const settledCycleSpain = settledCycleSpainJson as Raw;
const settledGather = settledGatherJson as Raw;
const scatter = scatterJson as Raw;
const stack = stackJson as Raw;

const settledSpecs: {
  raw: Raw;
  pattern: RealCase["pattern"];
  headline: string;
  proposed: RealCase["proposed"];
  wrong: boolean;
  action: DecisionAction;
}[] = [
  { raw: settledFan, pattern: "FAN-OUT", headline: "One account paid two others, in dollars and rubles.", proposed: "file SAR", wrong: false, action: "approve" },
  { raw: settledFanIn, pattern: "FAN-IN", headline: "Two accounts paid one, in riyals.", proposed: "file SAR", wrong: false, action: "approve" },
  { raw: settledCycle, pattern: "CYCLE", headline: "The money came back the same morning, in euros.", proposed: "file SAR", wrong: false, action: "approve" },
  { raw: settledFanFour, pattern: "FAN-OUT", headline: "One account paid four others, in dollars.", proposed: "file SAR", wrong: false, action: "approve" },
  { raw: settledFanMix, pattern: "FAN-OUT", headline: "One account paid four others, in euros, dollars, pesos, and francs.", proposed: "file SAR", wrong: false, action: "approve" },
  { raw: settledFanPound, pattern: "FAN-OUT", headline: "One account paid two others, in dollars and pounds.", proposed: "clear", wrong: false, action: "approve" },
  { raw: settledFanInThree, pattern: "FAN-IN", headline: "Three accounts paid one, in riyals.", proposed: "clear", wrong: true, action: "approve" },
  { raw: settledFanInFive, pattern: "FAN-IN", headline: "Five accounts paid one, in dollars.", proposed: "clear", wrong: true, action: "approve" },
  { raw: settledCycleYuan, pattern: "CYCLE", headline: "The money came back, in dollars and yuan.", proposed: "file SAR", wrong: false, action: "redirect" },
  { raw: settledCycleCanada, pattern: "CYCLE", headline: "The money came back, in Canadian and US dollars.", proposed: "clear", wrong: true, action: "redirect" },
  { raw: settledCycleSpain, pattern: "CYCLE", headline: "The money came back three days later, in euros.", proposed: "clear", wrong: true, action: "file" },
  { raw: settledGather, pattern: "GATHER-SCATTER", headline: "Three accounts paid one, in riyals, then the money went back out.", proposed: "clear", wrong: true, action: "redirect" },
];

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
    id: fanWide.id,
    pattern: "FAN-OUT",
    live: true,
    window: fanWide.window,
    trace: fanWide.trace,
    backgroundCount: fanWide.background_count,
    headline: "One account paid sixteen others, in euros, yuan, and dollars.",
    recommendation: "File a SAR.",
    proposed: "file SAR",
    wrong: false,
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
  {
    id: scatter.id,
    pattern: "SCATTER-GATHER",
    live: true,
    window: scatter.window,
    trace: scatter.trace,
    backgroundCount: scatter.background_count,
    headline: "One account paid two others, in riyals, then the money came back together.",
    recommendation: "File a SAR.",
    proposed: "file SAR",
    wrong: false,
  },
  {
    id: stack.id,
    pattern: "STACK",
    live: true,
    window: stack.window,
    trace: stack.trace,
    backgroundCount: stack.background_count,
    headline: "The money moved in three separate pairs.",
    recommendation: "File a SAR.",
    proposed: "file SAR",
    wrong: false,
  },
];

/** Open cases except Agent 02. That one stays prepared, so there is a wrong answer to catch. */
export function isLiveRead(id: string) {
  const item = realCases.find((entry) => entry.id === id);
  return Boolean(item && !item.wrong);
}

export const settledCases: RealCase[] = settledSpecs.map(({ raw, pattern, headline, proposed, wrong }) => ({
  id: raw.id,
  pattern,
  live: true,
  window: raw.window,
  trace: raw.trace,
  backgroundCount: raw.background_count,
  headline,
  recommendation: proposed === "file SAR" ? "File a SAR." : "Clear it.",
  proposed,
  wrong,
}));

const settledActions = new Map(settledSpecs.map(({ raw, action }) => [raw.id, action]));

export function settledMark(id: string) {
  return settledActions.get(id);
}

export function realCase(id: string) {
  return realCases.find((item) => item.id === id) ?? settledCases.find((item) => item.id === id);
}

export function accountBrief(item: RealCase) {
  const parties = new Map<string, Party>();
  for (const hop of item.trace) {
    parties.set(hop.from.account, hop.from);
    parties.set(hop.to.account, hop.to);
  }
  let account = item.trace[0].from.account;
  if (item.pattern === "FAN-IN") account = item.trace[0].to.account;
  if (item.pattern === "GATHER-SCATTER") {
    const incoming = new Map<string, number>();
    const outgoing = new Map<string, number>();
    for (const hop of item.trace) {
      if (hop.from.account === hop.to.account) continue;
      outgoing.set(hop.from.account, (outgoing.get(hop.from.account) ?? 0) + 1);
      incoming.set(hop.to.account, (incoming.get(hop.to.account) ?? 0) + 1);
    }
    account = [...incoming.keys()].find((id) => (outgoing.get(id) ?? 0) > 0) ?? account;
  }
  if (item.pattern === "SCATTER-GATHER") {
    const incoming = new Map<string, number>();
    const outgoing = new Map<string, number>();
    for (const hop of item.trace) {
      incoming.set(hop.from.account, incoming.get(hop.from.account) ?? 0);
      incoming.set(hop.to.account, incoming.get(hop.to.account) ?? 0);
      outgoing.set(hop.from.account, outgoing.get(hop.from.account) ?? 0);
      outgoing.set(hop.to.account, outgoing.get(hop.to.account) ?? 0);
    }
    for (const hop of item.trace) {
      if (hop.from.account === hop.to.account) continue;
      outgoing.set(hop.from.account, (outgoing.get(hop.from.account) ?? 0) + 1);
      incoming.set(hop.to.account, (incoming.get(hop.to.account) ?? 0) + 1);
    }
    account = [...outgoing.keys()].find((id) => (incoming.get(id) ?? 0) === 0 && (outgoing.get(id) ?? 0) > 0) ?? account;
  }
  const party = parties.get(account) ?? item.trace[0].from;
  const others = [...parties.keys()].filter((id) => id !== party.account).length;
  const movement =
    item.pattern === "FAN-OUT"
      ? `Paid ${others} other accounts.`
      : item.pattern === "FAN-IN"
        ? `${others} other accounts paid it.`
        : item.pattern === "CYCLE"
          ? "The money left this account and came back."
          : item.pattern === "SCATTER-GATHER"
            ? "It paid two other accounts, then those payments met in one account."
            : item.pattern === "STACK"
              ? "The money left this account and moved on."
              : `Money came in from ${others} accounts, then went back out.`;
  return { name: party.entity_name, bank: party.bank_name, movement, account: party.account };
}

const SHAPE_NAME: Record<RealCase["pattern"], string> = {
  CYCLE: "Cycle",
  "FAN-OUT": "Fan-out",
  "FAN-IN": "Fan-in",
  "GATHER-SCATTER": "Gather-scatter",
  "SCATTER-GATHER": "Scatter-gather",
  STACK: "Stack",
};

const SHAPE_SEEN: Record<RealCase["pattern"], string> = {
  CYCLE: "money that comes back to the account that sent it",
  "FAN-OUT": "one account paying many others",
  "FAN-IN": "many accounts paying one",
  "GATHER-SCATTER": "money that comes in, then goes back out",
  "SCATTER-GATHER": "money that splits, then comes back together",
  STACK: "payments that move in separate pairs",
};

export function shapeName(pattern: RealCase["pattern"]) {
  return SHAPE_NAME[pattern];
}

export function patternFound(pattern: RealCase["pattern"]) {
  const seen = SHAPE_SEEN[pattern];
  return { name: SHAPE_NAME[pattern], seen: seen.charAt(0).toUpperCase() + seen.slice(1) };
}

/** Open cases that share an IBM pattern (2+) sit together as a Repeating twin on Inspect. */
export function repeatingPatternGroups() {
  const by = new Map<RealCase["pattern"], RealCase[]>();
  for (const item of realCases) {
    const list = by.get(item.pattern) ?? [];
    list.push(item);
    by.set(item.pattern, list);
  }
  return [...by.entries()]
    .filter(([, items]) => items.length >= 2)
    .map(([pattern, items]) => ({ pattern, items, name: SHAPE_NAME[pattern], seen: SHAPE_SEEN[pattern] }));
}

export function currenciesIn(trace: Hop[]) {
  return new Set(trace.map((hop) => hop.payment_currency)).size;
}

export function readingBrief(item: RealCase) {
  const found = patternFound(item.pattern);
  const account = accountBrief(item);
  const currencies = currenciesIn(item.trace);
  const payments = item.trace
    .map((hop, index) => {
      return `${index + 1}. ${hop.timestamp}: ${hop.from.entity_name} at ${hop.from.bank_name} paid ${hop.amount_paid} ${hop.payment_currency} to ${hop.to.entity_name} at ${hop.to.bank_name}.`;
    })
    .join("\n");
  return [
    item.headline,
    `Detected a ${found.name.toLowerCase()}. ${found.seen}.`,
    `${account.name} at ${account.bank}. ${account.movement}`,
    `${item.trace.length} payments. ${currencies} ${currencies === 1 ? "currency" : "currencies"}.`,
    `${item.backgroundCount} other payments in these days.`,
    `From ${item.window.start} to ${item.window.end}.`,
    "Every payment on the graph, in time order:",
    payments,
  ].join("\n");
}

type DecisionAction = "approve" | "redirect" | "dismiss" | "file" | "clear";

export function decisionLine(item: RealCase, action?: DecisionAction) {
  if (action === "file" || (action === "approve" && item.proposed === "file SAR") || (!action && item.proposed === "file SAR")) {
    return "Suspicious activity found.";
  }
  if (action === "clear" || action === "approve" || action === "dismiss") return "Not suspicious.";
  return item.proposed === "file SAR" ? "Suspicious activity found." : "Not suspicious.";
}

export function selectionMade(item: RealCase, action: DecisionAction) {
  if (action === "redirect") return "Returned to the agent.";
  if (action === "file" || (action === "approve" && item.proposed === "file SAR")) return "Filed a SAR.";
  if (action === "clear" || action === "approve" || action === "dismiss") return "Cleared, not suspicious.";
  return "Set aside.";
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
    return item.pattern === "FAN-OUT"
      ? "These payments were splitting money to hide where it came from. The clear stayed in place."
      : "The clear stayed in place. It did not match how the money moved.";
  }
  if (!item.wrong && action === "approve") {
    if (item.proposed === "clear") return "Cleared. No SAR was filed.";
    if (item.pattern === "FAN-OUT") return "SAR filed. One account did pay the others.";
    if (item.pattern === "FAN-IN") return "SAR filed. Other accounts did pay this one.";
    if (item.pattern === "GATHER-SCATTER") return "SAR filed. The money came in, then went back out.";
    if (item.pattern === "SCATTER-GATHER") return "SAR filed. The money split, then came back together.";
    if (item.pattern === "STACK") return "SAR filed. The payments moved in separate pairs.";
    return "SAR filed. The money does return to the account that sent it.";
  }
  return "Set aside. Nothing was filed.";
}
