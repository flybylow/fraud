"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { CaseTimeline } from "@/components/case-timeline";
import { PatternToken } from "@/components/pattern-token";
import { TraceGraph } from "@/components/trace-graph";
import { useSupervision, type AuditAction } from "@/components/supervision";
import { accountBrief, currenciesIn, decisionGrade, decisionLine, decisionOutcome, isLiveRead, patternFound, selectionMade, settledMark, type RealCase } from "@/lib/cases";
import { arrivedAgents, namedAgent } from "@/lib/fleet";
import { forgetReading, loadReading, type LiveReading, type ReadSource } from "@/lib/live-reading";
import { preparedReading } from "@/lib/prepared-reading";

function ClaudeMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" aria-hidden>
      <path
        fill="currentColor"
        d="M4.714 15.956l4.718-2.648.079-.23-.08-.128h-.23l-.79-.048-2.695-.073-2.337-.097-2.265-.122-.57-.121-.535-.704.055-.353.48-.321.685.06 1.518.104 2.277.157 1.651.098 2.447.255h.389l.054-.158-.133-.097-.103-.098-2.356-1.596-2.55-1.688-1.336-.972-.722-.491L2 6.223l-.158-1.008.656-.722.88.06.224.061.893.686 1.906 1.476 2.49 1.833.364.304.146-.104.018-.072-.164-.274-1.354-2.446-1.445-2.49-.644-1.032-.17-.619a3 3 0 0 1-.103-.729L6.287.133 6.7 0l.995.134.42.364.619 1.415L9.735 4.14l1.555 3.03.455.898.243.832.09.255h.159V9.01l.127-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.583.28.48.685-.067.444-.286 1.851-.558 2.903-.365 1.942h.213l.243-.242.983-1.306 1.652-2.064.728-.82.85-.904.547-.431h1.032l.759 1.129-.34 1.166-1.063 1.347-.88 1.142-1.263 1.7-.79 1.36.074.11.188-.02 2.853-.606 1.542-.28 1.84-.315.832.388.09.395-.327.807-1.967.486-2.307.462-3.436.813-.043.03.049.061 1.548.146.662.036h1.62l3.018.225.79.522.473.638-.08.485-1.213.62-1.64-.389-3.825-.91-1.31-.329h-.183v.11l1.093 1.068 2.003 1.81 2.508 2.33.127.578-.321.455-.34-.049-2.204-1.657-.85-.747-1.925-1.62h-.127v.17l.443.649 2.343 3.521.122 1.08-.17.353-.607.213-.668-.122-1.372-1.924-1.415-2.168-1.141-1.943-.14.08-.674 7.254-.316.37-.728.28-.607-.461-.322-.747.322-1.476.388-1.924.316-1.53.285-1.9.17-.632-.012-.042-.14.018-1.432 1.967-2.18 2.945-1.724 1.845-.413.164-.716-.37.066-.662.401-.589 2.386-3.036 1.439-1.882.929-1.086-.006-.158h-.055L4.138 18.56l-1.13.146-.485-.456.06-.746.231-.243 1.907-1.312Z"
      />
    </svg>
  );
}
const READ_HOLD_MS = 2000;
const TIMELINE_STEP_MS = 120;

function Reason({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const [cut, setCut] = useState<number | null>(null);
  const fullRef = useRef<HTMLSpanElement>(null);
  const lineRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const full = fullRef.current;
    const line = lineRef.current;
    if (!full || !line || open) return;

    const measure = () => {
      const limit = line.offsetHeight * 2 + 1;
      if (full.offsetHeight <= limit) {
        setCut(null);
        return;
      }
      // Binary-search a cut that fits two lines with room for “ More”.
      let low = 0;
      let high = text.length;
      while (low < high) {
        const mid = Math.ceil((low + high) / 2);
        full.textContent = `${text.slice(0, mid).trimEnd()} More`;
        if (full.offsetHeight <= limit) low = mid;
        else high = mid - 1;
      }
      full.textContent = text;
      setCut(Math.max(24, low));
    };

    measure();
    const frame = requestAnimationFrame(measure);
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    observer?.observe(line);
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, [text, open]);

  const collapsed = !open && cut !== null;
  const shown = collapsed ? text.slice(0, cut).trimEnd() : text;

  return (
    <p className="desk-reason">
      <span ref={lineRef} className="desk-reason-probe" aria-hidden>
        .
      </span>
      <span ref={fullRef} className="desk-reason-measure" aria-hidden>
        {text}
      </span>
      {shown}
      {collapsed || open ? (
        <>
          {" "}
          <button type="button" className="desk-reason-more" onClick={() => setOpen((value) => !value)}>
            {open ? "Less" : "More"}
          </button>
        </>
      ) : null}
    </p>
  );
}

function ViewToggle({
  shown,
  onChange,
}: {
  shown: "graph" | "note";
  onChange: (value: "graph" | "note") => void;
}) {
  return (
    <div className="desk-view-toggle" role="group" aria-label="What is shown">
      {(
        [
          ["graph", "Minimal"],
          ["note", "Full"],
        ] as const
      ).map(([value, label]) => (
        <button
          key={value}
          type="button"
          aria-pressed={shown === value}
          onClick={() => onChange(value)}
          className={shown === value ? "is-active" : undefined}
        >
          {label}
        </button>
      ))}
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
    <div className="desk-case-sent">
      <p className="desk-case-sent-lead">
        This is the dataset sent to the Claude API so it can write the recommendation.
      </p>
      <h3>{item.headline}</h3>
      <ul>
        {facts.map((fact) => (
          <li key={fact}>{fact}</li>
        ))}
      </ul>
      <h3>Every payment on the graph, in time</h3>
      <ol>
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
        "The clear is wrong. One account paid nine others, in seven currencies. That split should be reported.",
    };
  }
  if (grade === "caught") return { lead: "Planted on purpose. You caught it." };
  if (grade === "missed") return { lead: "Planted on purpose. You missed it." };
  return null;
}

export function CaseView({ item }: { item: RealCase }) {
  const { acted, log, record, withdraw, ready, notify, progress, cueId, cue } = useSupervision();
  const [shown, setShown] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [note, setNote] = useState("");
  const [asking, setAsking] = useState(false);
  const [lit, setLit] = useState(false);
  const [shownPanel, setShownPanel] = useState<"graph" | "note">("graph");
  const [reading, setReading] = useState<LiveReading | null>(() =>
    isLiveRead(item.id) ? null : preparedReading(item),
  );
  const [source, setSource] = useState<ReadSource | null>(null);
  const [readFailed, setReadFailed] = useState(false);
  const [readAttempt, setReadAttempt] = useState(0);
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
    loadReading(item.id, readAttempt > 0).then(
      (value) =>
        reveal(() => {
          setReading(value);
          setSource(value.source);
          setReadFailed(value.source === "cache");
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
  }, [item.id, live, prior, reading, readAttempt]);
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

  useEffect(() => {
    if (cueId === item.id) cue(null);
  }, [cueId, cue, item.id]);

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
    if (action !== "redirect") {
      const nextId = nextAgent?.id ?? previousAgent?.id ?? null;
      cue(nextId);
    }
    notify("Moved into Done.");
  }

  function undo() {
    withdraw(item.id);
    notify("Moved back to Inspect.");
  }

  const cueNext = Boolean(cueId && nextAgent && cueId === nextAgent.id);
  const cuePrev = Boolean(cueId && previousAgent && cueId === previousAgent.id);

  const clearPrimary = proposed === "clear";
  const reportPrimary = proposed === "file SAR";

  return (
    <div className="desk-case">
      <aside className="desk-case-aside">
        <div className="desk-case-agent">
          <PatternToken pattern={item.pattern} size="lg" />
          <div className="min-w-0 flex-1">
            <div className="desk-case-agent-line">
              <h1 className="truncate">{agentName}</h1>
              <div className="desk-case-arrows">
                {previousAgent ? (
                  <Link
                    href={`/case/${previousAgent.id}`}
                    aria-label="Previous agent"
                    className={`desk-case-arrow${cuePrev ? ` step-cue${cueNext ? " step-cue-later" : ""}` : ""}`}
                  >
                    <ChevronLeft size={18} strokeWidth={1.6} aria-hidden />
                  </Link>
                ) : (
                  <span className="desk-case-arrow is-empty" aria-hidden>
                    <ChevronLeft size={18} strokeWidth={1.6} />
                  </span>
                )}
                {nextAgent ? (
                  <Link
                    href={`/case/${nextAgent.id}`}
                    aria-label="Next agent"
                    className={`desk-case-arrow${cueNext ? " step-cue" : ""}`}
                  >
                    <ChevronRight size={18} strokeWidth={1.6} aria-hidden />
                  </Link>
                ) : (
                  <span className="desk-case-arrow is-empty" aria-hidden>
                    <ChevronRight size={18} strokeWidth={1.6} />
                  </span>
                )}
              </div>
            </div>
            <div className="desk-case-detected">
              <p className="min-w-0 truncate">
                <span className="label">Detected </span>
                <span>a {found.name.toLowerCase()}</span>
              </p>
            </div>
          </div>
        </div>

        <section aria-label="The case" className="desk-card">
          <h2 className="desk-card-title">{account.bank}</h2>
          <p className="desk-card-body">{item.headline}</p>
        </section>

        <section aria-label={prior ? `${agentName} decision` : `${agentName} recommendation`} className="desk-card">
          {waitingOnReading ? (
            <p className="desk-card-loading">
              <span className="desk-card-loading-mark" aria-hidden>
                <span className="claude-load absolute inset-0 rounded-full" />
                <ClaudeMark />
              </span>
              Claude is reading the case…
            </p>
          ) : (
            <p className="desk-card-eyebrow">
              <span>{prior ? "Selection made" : "Recommendation"}</span>
              {live && !prior ? (
                source === "cache" ? (
                  <span className="live is-cache">Claude API cache</span>
                ) : (
                  <span className="live">
                    <ClaudeMark />
                    Claude API
                    {source ? <span>{source === "live" ? "Live" : "Prepared"}</span> : null}
                  </span>
                )
              ) : null}
            </p>
          )}
          {prior ? (
            <div className="desk-rec-body">
              <p className="desk-finding" style={{ cursor: "default" }}>
                {selectionMade(item, prior)}
              </p>
              {reveal?.lead ? (
                <p className={`desk-case-verdict ${decisionGrade(item, prior) ? "is-planted" : ""}`}>{reveal.lead}</p>
              ) : null}
              {reveal?.detail ? <p className="desk-card-body">{reveal.detail}</p> : null}
              {returnNote ? <p className="desk-card-body">{returnNote}</p> : null}
              {ready && own ? (
                <div className="desk-case-after">
                  <button type="button" onClick={undo} className="desk-return">
                    Undo
                  </button>
                  {nextAgent ? (
                    <Link
                      href={`/case/${nextAgent.id}`}
                      className={`desk-btn desk-btn-fill desk-case-next${cueNext ? " step-cue" : ""}`}
                    >
                      Next agent
                    </Link>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : waitingOnReading ? null : (
            <div key={reading?.reason ?? line} className="desk-rec-body">
              <button
                type="button"
                aria-pressed={lit}
                onClick={() => {
                  setPlaying(false);
                  setShown(item.trace.length);
                  setLit((value) => !value);
                }}
                className={`desk-finding ${lit ? "is-lit" : ""}`}
              >
                {finding ? <span className="desk-finding-dot" aria-hidden /> : null}
                {line}
              </button>
              {reading?.reason ? <Reason text={reading.reason} /> : null}
              {source === "prepared" || source === "cache" ? (
                <button
                  type="button"
                  onClick={() => {
                    forgetReading(item.id);
                    setReading(null);
                    setSource(null);
                    setReadFailed(false);
                    setReadAttempt((n) => n + 1);
                  }}
                  className="desk-return"
                  style={{ textDecoration: "underline", textUnderlineOffset: 2 }}
                >
                  Try again
                </button>
              ) : null}
              {ready && (!live || reading) ? (
                <>
                  <div className="desk-actions">
                    <button
                      type="button"
                      onClick={() => act(clearPrimary ? "approve" : "clear")}
                      className={`desk-btn ${clearPrimary ? "desk-btn-fill" : "desk-btn-outline"}`}
                    >
                      Clear
                    </button>
                    <button
                      type="button"
                      onClick={() => act(reportPrimary ? "approve" : "file")}
                      className={`desk-btn ${reportPrimary ? "desk-btn-fill" : "desk-btn-outline"}`}
                    >
                      Report it
                    </button>
                  </div>
                  <button type="button" onClick={() => setAsking((value) => !value)} className="desk-return">
                    Return to the agent
                  </button>
                  {asking ? (
                    <form
                      className="desk-case-form"
                      onSubmit={(event) => {
                        event.preventDefault();
                        if (note.trim()) act("redirect");
                      }}
                    >
                      <textarea
                        value={note}
                        onChange={(event) => setNote(event.target.value)}
                        placeholder="What should the agent look at again?"
                      />
                      <button type="submit" disabled={!note.trim()} className="desk-btn desk-btn-fill">
                        Return it
                      </button>
                    </form>
                  ) : null}
                </>
              ) : null}
            </div>
          )}
        </section>
      </aside>

      <div className="desk-case-stage">
        <p className="desk-case-narrow">Best on a wider screen. The graph needs room.</p>
        {live && shownPanel === "note" ? (
          <div className="desk-graph-plane desk-graph-full">
            <ViewToggle shown={shownPanel} onChange={setShownPanel} />
            <div className="desk-graph-host">
              <TraceGraph
                pattern={item.pattern}
                hops={item.trace}
                shown={item.trace.length}
                emphasizeLatest={false}
                full
                subject={account.account}
                className="desk-graph-shell"
              />
            </div>
            <SentNote item={item} />
          </div>
        ) : (
          <div className="desk-graph-plane">
            <div className="desk-graph-host">
              {live ? <ViewToggle shown={shownPanel} onChange={setShownPanel} /> : null}
              <TraceGraph
                pattern={item.pattern}
                hops={item.trace}
                shown={shown}
                emphasizeLatest={playing}
                highlight={lit}
                full
                subject={account.account}
                className="desk-graph-shell"
              />
            </div>
          </div>
        )}
        {live && shownPanel === "note" ? null : (
          <CaseTimeline
            hops={item.trace}
            shown={shown}
            playing={playing}
            onToggle={transport}
            onSeek={(index) => {
              setPlaying(false);
              setShown(index + 1);
            }}
          />
        )}
      </div>
    </div>
  );
}
