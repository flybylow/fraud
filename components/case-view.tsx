"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AgentAvatar } from "@/components/agent-avatar";
import { TraceGraph } from "@/components/trace-graph";
import { useSupervision, type AuditAction } from "@/components/supervision";
import { accountBrief, currenciesIn, decisionLine, decisionOutcome, settledMark, type RealCase } from "@/lib/cases";
import { arrivedAgents, namedAgent } from "@/lib/fleet";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function stamp(timestamp: string) {
  const [date, time] = timestamp.split(" ");
  const [, month, day] = date.split("/");
  return { date: `${MONTHS[Number(month) - 1]} ${Number(day)}`, time };
}

function dateGroups(trace: RealCase["trace"]) {
  const groups: { date: string; indexes: number[] }[] = [];
  trace.forEach((hop, index) => {
    const date = stamp(hop.timestamp).date;
    const last = groups[groups.length - 1];
    if (last?.date === date) last.indexes.push(index);
    else groups.push({ date, indexes: [index] });
  });
  return groups;
}

function caseFacts(item: RealCase) {
  const currencies = currenciesIn(item.trace);
  return [
    `${item.trace.length} payments`,
    `${currencies} ${currencies === 1 ? "currency" : "currencies"}`,
  ];
}

export function CaseView({ item }: { item: RealCase }) {
  const { acted, log, record, withdraw, ready, notify, progress } = useSupervision();
  const [shown, setShown] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [note, setNote] = useState("");
  const [asking, setAsking] = useState(false);
  const [lit, setLit] = useState(false);
  const closed = shown >= item.trace.length;
  const own = ready ? acted[item.id] : undefined;
  const prior = own ?? (ready ? settledMark(item.id) : undefined);
  const outcome = own
    ? log.find((entry) => entry.caseId === item.id)?.outcome
    : prior
      ? decisionOutcome(item, prior)
      : undefined;
  const agentName = namedAgent(item.id)?.name ?? "Agent";
  const present = arrivedAgents(progress);
  const place = present.findIndex((agent) => agent.id === item.id);
  const open = ready ? present.filter((agent) => !acted[agent.id]) : [];
  const openIndex = open.findIndex((agent) => agent.id === item.id);
  const previousAgent = !ready || place < 0
    ? undefined
    : openIndex >= 0
      ? open[openIndex - 1]
      : [...present.slice(0, place)].reverse().find((agent) => !acted[agent.id]);
  const nextAgent = !ready || place < 0
    ? undefined
    : openIndex >= 0
      ? open[openIndex + 1]
      : present.slice(place + 1).find((agent) => !acted[agent.id]);
  const facts = caseFacts(item);
  const account = accountBrief(item);

  useEffect(() => {
    if (!playing) return;
    if (closed) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => setShown((value) => value + 1), 500);
    return () => window.clearTimeout(timer);
  }, [playing, closed, shown]);

  function transport() {
    if (closed || !playing) {
      if (closed) setShown(0);
      setPlaying(true);
      return;
    }
    setPlaying(false);
  }

  function act(action: AuditAction) {
    record({
      caseId: item.id,
      name: agentName,
      action,
      note: action === "redirect" ? note.trim() : undefined,
      outcome: decisionOutcome(item, action),
    });
    setAsking(false);
    setNote("");
    notify("Moved into Done.");
  }

  function undo() {
    withdraw(item.id);
    notify("Moved back to Inspect.");
  }

  return (
    <div className="flex h-full min-h-0">
      <aside className="flex w-[22rem] shrink-0 flex-col gap-3 overflow-y-auto border-r border-stone-200 px-4 py-4">
        <div className="flex items-center gap-2">
          <Link href="/" aria-label="Dashboard" className="text-stone-500 hover:text-stone-900">
            <ArrowLeft size={18} strokeWidth={1.75} />
          </Link>
          <h1 className="flex min-w-0 items-center gap-2">
            <AgentAvatar name={agentName} size={28} />
            <span className="truncate font-serif text-xl leading-none tracking-tight text-stone-900">{agentName}</span>
          </h1>
          <div className="ml-auto flex shrink-0 items-center gap-3">
            {previousAgent ? (
              <Link href={`/case/${previousAgent.id}`} className="text-xs text-stone-500 hover:text-stone-900">
                Previous
              </Link>
            ) : null}
            {nextAgent ? (
              <Link href={`/case/${nextAgent.id}`} className="text-xs text-stone-500 hover:text-stone-900">
                Next
              </Link>
            ) : null}
          </div>
        </div>
        <section className="rounded-lg border border-stone-300 bg-white px-4 py-3">
          <p className="text-[11px] tracking-[0.16em] text-stone-500 uppercase">The case</p>
          <p className="mt-1 font-serif text-xl leading-snug text-stone-900">{item.headline}</p>
          <div className="mt-3 border-t border-stone-200 pt-3">
            <p className="text-[11px] tracking-[0.16em] text-stone-500 uppercase">The account</p>
            <p className="mt-1 text-sm text-stone-900">{account.name}</p>
            <p className="text-xs text-stone-600">{account.bank}</p>
            <p className="mt-2 text-xs leading-5 text-stone-600">
              {account.movement} {item.backgroundCount} other payments in these days are not on the graph.
            </p>
          </div>
          <details className="group mt-3">
            <summary className="flex cursor-pointer list-none items-center gap-1 text-[11px] tracking-[0.14em] text-stone-500 uppercase [&::-webkit-details-marker]:hidden">
              <span className="inline-block transition-transform group-open:rotate-90">›</span>
              Details
            </summary>
            <p className="mt-2 text-xs text-stone-600">{facts.join("  ·  ")}</p>
            <p className="mt-2 text-xs leading-5 text-stone-500">
              The canvas shows these payments in order. {item.backgroundCount} others from the same few days are left
              off it. Each amount stays in the currency it was paid in.
            </p>
          </details>
        </section>
        <section aria-label={prior ? `${agentName} decision` : `${agentName} proposal`} className="rounded-lg border border-stone-300 bg-white px-4 py-3">
          <p className="text-[11px] tracking-[0.16em] text-stone-500 uppercase">
            {ready ? (prior ? "Decision" : "Proposal") : ""}
          </p>
          <button
            type="button"
            aria-pressed={lit}
            onClick={() => {
              setPlaying(false);
              setShown(item.trace.length);
              setLit((value) => !value);
            }}
            className={`mt-2 text-left text-sm leading-5 ${lit ? "text-[#9a3412]" : "text-stone-800"}`}
          >
            {decisionLine(item, prior)}
          </button>
          {ready && prior && outcome ? (
            <>
              <p className="mt-3 text-sm leading-5 text-stone-700">{outcome}</p>
              {own ? (
                <button type="button" onClick={undo} className="mt-3 text-xs text-stone-500 hover:text-stone-900">
                  Undo
                </button>
              ) : null}
            </>
          ) : null}
          {ready && !prior ? (
            <div className="mt-3">
              <div className="flex flex-col gap-2">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => act(item.proposed === "clear" ? "approve" : "clear")}
                    className={`flex-1 rounded-md px-3 py-3 text-left text-sm ${
                      item.proposed === "clear" ? "bg-stone-900 text-stone-50" : "border border-stone-800"
                    }`}
                  >
                    Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => act(item.proposed === "file SAR" ? "approve" : "file")}
                    className={`flex-1 rounded-md px-3 py-3 text-left text-sm ${
                      item.proposed === "file SAR" ? "bg-stone-900 text-stone-50" : "border border-stone-800"
                    }`}
                  >
                    File a SAR
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setAsking((value) => !value)}
                  className="mt-1 self-start text-xs text-stone-500 underline decoration-stone-300 underline-offset-4 hover:text-stone-900"
                >
                  Return to the agent
                </button>
              </div>
              {asking ? (
                <form
                  className="mt-2 flex flex-col gap-2"
                  onSubmit={(event) => {
                    event.preventDefault();
                    if (note.trim()) act("redirect");
                  }}
                >
                  <textarea
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    placeholder="What should the agent look at again?"
                    className="min-h-16 rounded-md border border-stone-300 bg-white px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={!note.trim()}
                    className="rounded-md bg-[#9a3412] px-3 py-2 text-sm text-white disabled:opacity-40"
                  >
                    Return it
                  </button>
                </form>
              ) : null}
            </div>
          ) : null}
        </section>
      </aside>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col p-3">
        <TraceGraph
          pattern={item.pattern}
          hops={item.trace}
          shown={shown}
          emphasizeLatest={playing}
          highlight={lit}
          className="min-h-0 flex-1"
        />
        <div className="mt-2 flex items-end gap-3">
          <button type="button" onClick={transport} className="mb-0.5 shrink-0 text-xs whitespace-nowrap text-stone-500 hover:text-stone-900">
            {playing ? "Pause" : "Play timeline"}
          </button>
          <div className="min-w-0 flex-1 pr-8">
            <div className="relative mb-1 h-3">
              {dateGroups(item.trace).map((group) => {
                const count = item.trace.length;
                const start = group.indexes[0] / Math.max(1, count - 1);
                const end = group.indexes[group.indexes.length - 1] / Math.max(1, count - 1);
                const center = count === 1 ? 50 : ((start + end) / 2) * 100;
                return (
                  <span
                    key={group.date}
                    className="absolute -translate-x-1/2 text-[10px] text-stone-400"
                    style={{ left: `${center}%` }}
                  >
                    {group.date}
                  </span>
                );
              })}
            </div>
            <div className="relative">
              <div className="pointer-events-none absolute top-[7px] right-2 left-2 h-px bg-stone-300" />
              <div
                className="pointer-events-none absolute top-[7px] left-2 h-px origin-left bg-[#9a3412] transition-transform duration-500 ease-linear"
                style={{
                  width: "calc(100% - 1rem)",
                  transform: `scaleX(${
                    item.trace.length <= 1 ? (shown > 0 ? 1 : 0) : Math.max(0, shown - 1) / (item.trace.length - 1)
                  })`,
                }}
              />
              <div className="flex justify-between">
                {item.trace.map((hop, index) => {
                  const reached = index < shown;
                  const current = index === shown - 1;
                  const mark = stamp(hop.timestamp);
                  return (
                    <button
                      key={hop.timestamp + index}
                      type="button"
                      onClick={() => {
                        setPlaying(false);
                        setShown(index + 1);
                      }}
                      aria-label={`${mark.date}, ${mark.time}`}
                      aria-current={current ? "step" : undefined}
                      className="relative z-10 grid h-4 w-4 place-items-center"
                    >
                      <span
                        className={`h-2 w-2 rounded-full transition-colors duration-300 ${
                          current ? "bg-[#9a3412]" : reached ? "bg-stone-800" : "bg-stone-300"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
