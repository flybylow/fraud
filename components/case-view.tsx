"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AgentAvatar } from "@/components/agent-avatar";
import { InfoTip } from "@/components/info-tip";
import { TraceGraph } from "@/components/trace-graph";
import { useSupervision, type AuditAction } from "@/components/supervision";
import { accountBrief, currenciesIn, decisionGrade, decisionLine, decisionOutcome, isLiveRead, patternFound, selectionMade, settledMark, type RealCase } from "@/lib/cases";
import { arrivedAgents, namedAgent } from "@/lib/fleet";
import { forgetReading, loadReading, type LiveReading } from "@/lib/live-reading";
import { preparedReading } from "@/lib/prepared-reading";

function ClaudeMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" aria-hidden>
      <path
        fill="#D97757"
        d="M4.714 15.956l4.718-2.648.079-.23-.08-.128h-.23l-.79-.048-2.695-.073-2.337-.097-2.265-.122-.57-.121-.535-.704.055-.353.48-.321.685.06 1.518.104 2.277.157 1.651.098 2.447.255h.389l.054-.158-.133-.097-.103-.098-2.356-1.596-2.55-1.688-1.336-.972-.722-.491L2 6.223l-.158-1.008.656-.722.88.06.224.061.893.686 1.906 1.476 2.49 1.833.364.304.146-.104.018-.072-.164-.274-1.354-2.446-1.445-2.49-.644-1.032-.17-.619a3 3 0 0 1-.103-.729L6.287.133 6.7 0l.995.134.42.364.619 1.415L9.735 4.14l1.555 3.03.455.898.243.832.09.255h.159V9.01l.127-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.583.28.48.685-.067.444-.286 1.851-.558 2.903-.365 1.942h.213l.243-.242.983-1.306 1.652-2.064.728-.82.85-.904.547-.431h1.032l.759 1.129-.34 1.166-1.063 1.347-.88 1.142-1.263 1.7-.79 1.36.074.11.188-.02 2.853-.606 1.542-.28 1.84-.315.832.388.09.395-.327.807-1.967.486-2.307.462-3.436.813-.043.03.049.061 1.548.146.662.036h1.62l3.018.225.79.522.473.638-.08.485-1.213.62-1.64-.389-3.825-.91-1.31-.329h-.183v.11l1.093 1.068 2.003 1.81 2.508 2.33.127.578-.321.455-.34-.049-2.204-1.657-.85-.747-1.925-1.62h-.127v.17l.443.649 2.343 3.521.122 1.08-.17.353-.607.213-.668-.122-1.372-1.924-1.415-2.168-1.141-1.943-.14.08-.674 7.254-.316.37-.728.28-.607-.461-.322-.747.322-1.476.388-1.924.316-1.53.285-1.9.17-.632-.012-.042-.14.018-1.432 1.967-2.18 2.945-1.724 1.845-.413.164-.716-.37.066-.662.401-.589 2.386-3.036 1.439-1.882.929-1.086-.006-.158h-.055L4.138 18.56l-1.13.146-.485-.456.06-.746.231-.243 1.907-1.312Z"
      />
    </svg>
  );
}
const READ_HOLD_MS = 2000;
const TIMELINE_STEP_MS = 120;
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

function Reason({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const [overflows, setOverflows] = useState(false);
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || open) return;
    const measure = () => setOverflows(node.scrollHeight > node.clientHeight + 1);
    measure();
    const frame = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(frame);
  }, [text, open]);

  return (
    <div className="mt-2">
      <p ref={ref} className={`text-sm leading-5 text-stone-600 ${open ? "" : "line-clamp-2"}`}>
        {text}
      </p>
      {overflows ? (
        <button type="button" onClick={() => setOpen((value) => !value)} className="mt-1 text-xs text-stone-900 hover:underline">
          {open ? "Less" : "More"}
        </button>
      ) : null}
    </div>
  );
}

function SentNote({ item }: { item: RealCase }) {
  const found = patternFound(item.pattern);
  const account = accountBrief(item);
  const currencies = currenciesIn(item.trace);
  const facts = [
    `Detected a ${found.name.toLowerCase()}. ${found.seen}.`,
    `${account.name} at ${account.bank}. ${account.movement}`,
    `${item.trace.length} payments. ${currencies} ${currencies === 1 ? "currency" : "currencies"}.`,
    `${item.backgroundCount} other payments in these days.`,
    `From ${item.window.start} to ${item.window.end}.`,
  ];
  return (
    <div className="min-h-0 overflow-auto pr-1 text-xs leading-5 text-stone-600">
      <p className="text-[11px] leading-5 text-stone-400">
        This is the dataset sent to the Claude API so it can write the recommendation.
      </p>
      <h3 className="mt-3 text-xs font-medium text-stone-700">{item.headline}</h3>
      <ul className="mt-2 list-disc space-y-1 pl-4">
        {facts.map((fact) => (
          <li key={fact}>{fact}</li>
        ))}
      </ul>
      <h3 className="mt-4 text-xs font-medium text-stone-700">Every payment on the graph, in time</h3>
      <ol className="mt-2 list-decimal space-y-1 pl-4">
        {item.trace.map((hop, index) => (
          <li key={`${hop.timestamp}-${index}`}>
            {hop.timestamp}: {hop.from.entity_name} at {hop.from.bank_name} paid {hop.amount_paid} {hop.payment_currency} to{" "}
            {hop.to.entity_name} at {hop.to.bank_name}.
          </li>
        ))}
      </ol>
    </div>
  );
}

function catchCopy(item: RealCase, action: AuditAction) {
  const grade = decisionGrade(item, action);
  if (grade === "missed" && item.id === "fan-out-20220902-2258") {
    return {
      lead: "Planted on purpose. You missed it.",
      detail:
        "The clear is wrong. One account paid nine others, in seven currencies. That split should be reported. Undo, then Report it.",
    };
  }
  if (grade === "caught") return { lead: "Planted on purpose. You caught it." };
  if (grade === "missed") return { lead: "Planted on purpose. You missed it." };
  return { lead: "This one was straight." };
}

export function CaseView({ item }: { item: RealCase }) {
  const { acted, log, record, withdraw, ready, notify, progress } = useSupervision();
  const [shown, setShown] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [note, setNote] = useState("");
  const [asking, setAsking] = useState(false);
  const [lit, setLit] = useState(false);
  const [shownPanel, setShownPanel] = useState<"graph" | "note">("graph");
  const [stepCue, setStepCue] = useState(false);
  const [reading, setReading] = useState<LiveReading | null>(() =>
    isLiveRead(item.id) ? null : preparedReading(item),
  );
  const [source, setSource] = useState<"live" | "prepared" | null>(null);
  const [readFailed, setReadFailed] = useState(false);
  const closed = shown >= item.trace.length;
  const own = ready ? acted[item.id] : undefined;
  const prior = own ?? (ready ? settledMark(item.id) : undefined);
  const agentName = namedAgent(item.id)?.name ?? "Agent";
  const live = isLiveRead(item.id);
  const proposed = reading?.proposed ?? item.proposed;
  const line = decisionLine({ ...item, proposed });
  const finding = line === "Suspicious activity found.";
  const reveal = prior ? catchCopy(item, prior) : null;
  const waitingOnReading = live && !prior && !reading && !readFailed;
  const returnNote = log.find((entry) => entry.caseId === item.id)?.note;
  const present = arrivedAgents(progress);
  const place = present.findIndex((agent) => agent.id === item.id);
  const open = ready ? present.filter((agent) => !acted[agent.id]) : [];
  const openIndex = open.findIndex((agent) => agent.id === item.id);

  useEffect(() => {
    if (!live || prior || reading) return;
    const startedAt = performance.now();
    let cancel = false;
    let timer = 0;
    const reveal = (run: () => void) => {
      const wait = Math.max(0, READ_HOLD_MS - (performance.now() - startedAt));
      timer = window.setTimeout(() => {
        if (!cancel) run();
      }, wait);
    };
    loadReading(item.id).then(
      (value) =>
        reveal(() => {
          setReading(value);
          setSource("live");
        }),
      () =>
        reveal(() => {
          setReading(preparedReading(item));
          setSource("prepared");
          setReadFailed(true);
        }),
    );
    return () => {
      cancel = true;
      window.clearTimeout(timer);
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
  const account = accountBrief(item);
  const found = patternFound(item.pattern);

  useEffect(() => {
    if (!playing) return;
    if (closed) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => setShown((value) => value + 1), TIMELINE_STEP_MS);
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
    if (action !== "redirect") setStepCue(true);
    notify("Moved into Done.");
  }

  function undo() {
    setStepCue(false);
    withdraw(item.id);
    notify("Moved back to Inspect.");
  }

  return (
    <div className="flex h-full min-h-0 flex-col md:flex-row">
      <aside className="flex max-h-[48%] w-full shrink-0 flex-col gap-3 overflow-y-auto border-b border-stone-200 px-4 py-3 md:max-h-none md:w-80 md:border-r md:border-b-0">
        <div className="flex items-center gap-3">
          <Link href="/" aria-label="Dashboard" className="text-stone-500 hover:text-stone-900">
            <ArrowLeft size={18} strokeWidth={1.75} />
          </Link>
          <div className="ml-auto flex shrink-0 items-center gap-3">
            {previousAgent ? (
              <Link
                href={`/case/${previousAgent.id}`}
                className={`text-xs hover:text-stone-900 ${stepCue ? `step-cue${nextAgent ? " step-cue-later" : ""}` : "text-stone-500"}`}
              >
                Previous
              </Link>
            ) : null}
            {nextAgent ? (
              <Link
                href={`/case/${nextAgent.id}`}
                className={`text-xs hover:text-stone-900 ${stepCue ? "step-cue" : "text-stone-500"}`}
              >
                Next
              </Link>
            ) : null}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <AgentAvatar name={agentName} pattern={item.pattern} size={36} />
          <div className="min-w-0">
            <h1 className="truncate font-serif text-lg leading-none tracking-tight text-stone-900">{agentName}</h1>
            <div className="mt-0.5 flex min-w-0 items-center gap-1 text-xs leading-4">
              <p className="min-w-0 truncate">
                <span className="text-stone-400">Detected </span>
                <span className="text-stone-900">a {found.name.toLowerCase()}</span>
              </p>
              <InfoTip label={`What is a ${found.name.toLowerCase()}?`} tipClassName="left-auto right-0">
                {found.seen}.
              </InfoTip>
            </div>
          </div>
        </div>
        <section aria-label="The case" className="rounded-lg border border-stone-300 bg-white px-4 py-3">
          <h2 className="font-serif text-xl leading-snug tracking-tight text-stone-900">{account.bank}</h2>
          <p className="mt-1 text-sm leading-5 text-stone-600">{item.headline}</p>
        </section>
        <section aria-label={prior ? `${agentName} decision` : `${agentName} recommendation`} className="rounded-lg border border-stone-300 bg-white px-4 py-3">
          {waitingOnReading ? (
            <p className="inline-flex items-center gap-2 text-[11px] tracking-normal text-stone-500">
              <span className="relative grid size-5 place-items-center" aria-hidden>
                <span className="claude-load absolute inset-0 rounded-full bg-[#D97757]/30" />
                <ClaudeMark />
              </span>
              Claude API loading
            </p>
          ) : (
            <p className="flex items-center gap-2 text-[11px] tracking-[0.16em] text-stone-500 uppercase">
              <span>{prior ? "Selection made" : "Recommendation"}</span>
              {live && !prior ? (
                <span className="inline-flex items-center gap-1 text-[11px] tracking-normal text-stone-400 normal-case">
                  <ClaudeMark />
                  Claude API
                  {source ? <span>{source === "live" ? "Live" : "Prepared"}</span> : null}
                </span>
              ) : null}
            </p>
          )}
          {prior ? (
            <>
              <p className="mt-2 text-sm leading-5 text-stone-900">{selectionMade(item, prior)}</p>
              <p
                className={`mt-2 text-sm leading-5 ${
                  decisionGrade(item, prior) ? "font-medium text-[#f97316]" : "text-stone-600"
                }`}
              >
                {reveal?.lead}
              </p>
              {reveal?.detail ? <p className="mt-2 text-sm leading-5 text-stone-900">{reveal.detail}</p> : null}
              {returnNote ? <p className="mt-2 text-sm leading-5 text-stone-600">{returnNote}</p> : null}
            </>
          ) : waitingOnReading ? null : (
            <>
              <button
                type="button"
                aria-pressed={lit}
                onClick={() => {
                  setPlaying(false);
                  setShown(item.trace.length);
                  setLit((value) => !value);
                }}
                className={`mt-2 flex items-center gap-2 text-left text-sm leading-5 ${
                  finding ? "font-medium" : ""
                } ${lit ? "text-[#f97316]" : "text-stone-900"}`}
              >
                {finding ? <span className="h-2 w-2 shrink-0 rounded-full bg-[#f97316]" aria-hidden /> : null}
                {line}
              </button>
              {reading?.reason ? <Reason text={reading.reason} /> : null}
              {source === "prepared" ? (
                <button
                  type="button"
                  onClick={() => {
                    forgetReading(item.id);
                    setReading(null);
                    setSource(null);
                    setReadFailed(false);
                  }}
                  className="mt-2 text-xs text-stone-900 underline decoration-stone-300 underline-offset-2"
                >
                  Try again
                </button>
              ) : null}
            </>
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
                  Report it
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
                    className="rounded-md bg-[#f97316] px-3 py-2 text-sm text-white disabled:opacity-40"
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
        <p className="mb-2 text-[11px] text-stone-400 md:hidden">Best on a wider screen. The graph needs room.</p>
        {live ? (
          <div className="mb-2 flex justify-end gap-2" role="group" aria-label="What is shown">
            {(
              [
                ["graph", "Minimal"],
                ["note", "Full"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={shownPanel === value}
                onClick={() => setShownPanel(value)}
                className={`rounded-full px-2.5 py-1 text-xs ${
                  shownPanel === value ? "bg-[#f97316] text-stone-50" : "text-stone-500 hover:text-stone-900"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        ) : null}
        {live && shownPanel === "note" ? (
          <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-2">
            <TraceGraph
              pattern={item.pattern}
              hops={item.trace}
              shown={item.trace.length}
              emphasizeLatest={false}
              full
              className="min-h-0"
            />
            <SentNote item={item} />
          </div>
        ) : (
          <TraceGraph
            pattern={item.pattern}
            hops={item.trace}
            shown={shown}
            emphasizeLatest={playing}
            highlight={lit}
            full
            className="min-h-0 flex-1"
          />
        )}
        {live && shownPanel === "note" ? null : (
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
                className="pointer-events-none absolute top-[7px] left-2 h-px origin-left bg-[#f97316] transition-transform duration-[120ms] ease-linear"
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
                          current ? "bg-[#f97316]" : reached ? "bg-stone-800" : "bg-stone-300"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
        )}
      </div>
    </div>
  );
}
