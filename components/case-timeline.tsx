"use client";

import type { Hop } from "@/lib/cases";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function stamp(timestamp: string) {
  const [date, time] = timestamp.split(" ");
  const [, month, day] = date.split("/");
  return { date: `${MONTHS[Number(month) - 1]} ${Number(day)}`, time };
}

function dateGroups(trace: Hop[]) {
  const groups: { date: string; indexes: number[] }[] = [];
  trace.forEach((hop, index) => {
    const date = stamp(hop.timestamp).date;
    const last = groups[groups.length - 1];
    if (last?.date === date) last.indexes.push(index);
    else groups.push({ date, indexes: [index] });
  });
  return groups;
}

function PlayGlyph() {
  return (
    <svg viewBox="0 0 16 16" width="10" height="10" aria-hidden>
      <path d="M5.5 3.2v9.6L13 8Z" fill="currentColor" />
    </svg>
  );
}

function PauseGlyph() {
  return (
    <svg viewBox="0 0 16 16" width="10" height="10" aria-hidden>
      <path d="M4.5 3.5h2.2v9H4.5zm4.8 0h2.2v9H9.3z" fill="currentColor" />
    </svg>
  );
}

/** Compact case timeline — icon transport + hairline rail, dates under the dots. */
export function CaseTimeline({
  hops,
  shown,
  playing,
  onToggle,
  onSeek,
}: {
  hops: Hop[];
  shown: number;
  playing: boolean;
  onToggle: () => void;
  onSeek: (index: number) => void;
}) {
  const count = hops.length;
  const progress =
    count <= 1 ? (shown > 0 ? 1 : 0) : Math.max(0, shown - 1) / Math.max(1, count - 1);

  return (
    <div className="desk-timeline">
      <button
        type="button"
        onClick={onToggle}
        className="desk-timeline-play"
        aria-label={playing ? "Pause" : "Play"}
      >
        {playing ? <PauseGlyph /> : <PlayGlyph />}
      </button>
      <div className="desk-timeline-rail">
        <div className="desk-timeline-steps">
          <div className="desk-timeline-track" />
          <div className="desk-timeline-progress" style={{ transform: `scaleX(${progress})` }} />
          {hops.map((hop, index) => {
            const reached = index < shown;
            const current = index === shown - 1;
            const mark = stamp(hop.timestamp);
            return (
              <button
                key={`${hop.timestamp}-${index}`}
                type="button"
                onClick={() => onSeek(index)}
                aria-label={`${mark.date}, ${mark.time}`}
                aria-current={current ? "step" : undefined}
                className="desk-timeline-step"
              >
                <span className={`desk-timeline-dot ${current ? "is-current" : reached ? "is-reached" : ""}`} />
              </button>
            );
          })}
        </div>
        <div className="desk-timeline-dates">
          {dateGroups(hops).map((group) => {
            const start = group.indexes[0] / Math.max(1, count - 1);
            const end = group.indexes[group.indexes.length - 1] / Math.max(1, count - 1);
            const center = count === 1 ? 50 : ((start + end) / 2) * 100;
            return (
              <span key={group.date} className="desk-timeline-date" style={{ left: `${center}%` }}>
                {group.date}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
