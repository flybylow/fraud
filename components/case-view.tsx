"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AgentAvatar } from "@/components/agent-avatar";
import { TraceGraph } from "@/components/trace-graph";
import { useSupervision, type AuditAction } from "@/components/supervision";
import { accountBrief, currenciesIn, decisionLine, decisionOutcome, liveReadId, patternFound, selectionMade, settledMark, type RealCase } from "@/lib/cases";
import { arrivedAgents, namedAgent } from "@/lib/fleet";
import { cachedReading, loadReading, type LiveReading } from "@/lib/live-reading";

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
  const { acted, record, withdraw, ready, notify, progress } = useSupervision();
  const [shown, setShown] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [note, setNote] = useState("");
  const [asking, setAsking] = useState(false);
  const [lit, setLit] = useState(false);
  const [reading, setReading] = useState<LiveReading | null>(() => cachedReading(item.id) ?? null);
  const [readFailed, setReadFailed] = useState(false);
  const closed = shown >= item.trace.length;
  const own = ready ? acted[item.id] : undefined;
  const prior = own ?? (ready ? settledMark(item.id) : undefined);
  const agentName = namedAgent(item.id)?.name ?? "Agent";
  const live = item.id === liveReadId;
  const proposed = reading?.proposed ?? item.proposed;
  const waitingOnReading = live && !prior && !reading && !readFailed;
  const present = arrivedAgents(progress);
  const place = present.findIndex((agent) => agent.id === item.id);
  const open = ready ? present.filter((agent) => !acted[agent.id]) : [];
  const openIndex = open.findIndex((agent) => agent.id === item.id);

  useEffect(() => {
    if (!live || prior || reading) return;
    let cancel = false;
    loadReading(item.id).then(
      (value) => {
        if (!cancel) setReading(value);
      },
      () => {
        if (!cancel) setReadFailed(true);
      },
    );
    return () => {
      cancel = true;
    };
  }, [item.id, live, prior, reading]);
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
  const found = patternFound(item.pattern);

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
      <aside className="flex w-80 shrink-0 flex-col gap-4 overflow-y-auto border-r border-stone-200 px-4 py-4">
        <div className="flex items-center gap-3">
          <Link href="/" aria-label="Dashboard" className="text-stone-500 hover:text-stone-900">
            <ArrowLeft size={18} strokeWidth={1.75} />
          </Link>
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
        <div className="flex items-center gap-3">
          <AgentAvatar name={agentName} pattern={item.pattern} size={56} />
          <div className="min-w-0">
            <h1 className="truncate font-serif text-xl leading-none tracking-tight text-stone-900">{agentName}</h1>
            <p className="mt-1 truncate text-sm leading-5" title={`${found.seen}`}>
              <span className="text-xs text-stone-400">Detected </span>
              <span className="text-stone-900">a {found.name.toLowerCase()}</span>
            </p>
          </div>
        </div>
        <section aria-label="The case" className="rounded-lg border border-stone-300 bg-white px-4 py-3">
          <h2 className="font-serif text-xl leading-snug tracking-tight text-stone-900">{account.bank}</h2>
          <p className="mt-1 text-sm leading-5 text-stone-600">{item.headline}</p>
          <p className="mt-2 text-xs leading-5 text-stone-500">{item.backgroundCount} other payments in these days.</p>
          <details className="group mt-2">
            <summary className="flex cursor-pointer list-none items-center gap-1 text-[11px] tracking-[0.14em] text-stone-500 uppercase [&::-webkit-details-marker]:hidden">
              <span className="inline-block transition-transform group-open:rotate-90">›</span>
              Details
            </summary>
            <p className="mt-2 text-xs text-stone-600">{account.name}</p>
            <p className="mt-1 text-xs text-stone-600">{facts.join("  ·  ")}</p>
            <p className="mt-2 text-xs leading-5 text-stone-500">
              Each amount stays in the currency it was paid in. {account.movement}
            </p>
          </details>
        </section>
        <section aria-label={prior ? `${agentName} decision` : `${agentName} recommendation`} className="rounded-lg border border-stone-300 bg-white px-4 py-3">
          <p className="text-[11px] tracking-[0.16em] text-stone-500 uppercase">{prior ? "Selection made" : "Recommendation"}</p>
          {prior ? (
            <p className="mt-2 text-sm leading-5 text-stone-900">{selectionMade(item, prior)}</p>
          ) : waitingOnReading ? (
            <p className="mt-2 text-sm leading-5 text-stone-600">{agentName} is reading these payments.</p>
          ) : readFailed && live && !reading ? (
            <p className="mt-2 text-sm leading-5 text-stone-600">The reading did not come back.</p>
          ) : (
            <button
              type="button"
              aria-pressed={lit}
              onClick={() => {
                setPlaying(false);
                setShown(item.trace.length);
                setLit((value) => !value);
              }}
              className={`mt-2 text-left text-sm leading-5 ${lit ? "text-[#9a3412]" : "text-stone-900"}`}
            >
              {decisionLine({ ...item, proposed })}
            </button>
          )}
          {ready && !prior && (!live || reading) ? (
            <div className="mt-3">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => act(proposed === "clear" ? "approve" : "clear")}
                  className={`flex-1 rounded-md px-3 py-3 text-left text-sm ${
                    proposed === "clear" ? "bg-stone-900 text-stone-50" : "border border-stone-800"
                  }`}
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={() => act(proposed === "file SAR" ? "approve" : "file")}
                  className={`flex-1 rounded-md px-3 py-3 text-left text-sm ${
                    proposed === "file SAR" ? "bg-stone-900 text-stone-50" : "border border-stone-800"
                  }`}
                >
                  File a SAR
                </button>
              </div>
              <button
                type="button"
                onClick={() => setAsking((value) => !value)}
                className="mt-3 text-xs text-stone-500 underline decoration-stone-300 underline-offset-4 hover:text-stone-900"
              >
                Return to the agent
              </button>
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
          {ready && own ? (
            <button type="button" onClick={undo} className="mt-3 text-xs text-stone-500 hover:text-stone-900">
              Undo
            </button>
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
