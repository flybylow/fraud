"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { PatternToken } from "@/components/pattern-token";
import { useSupervision, type AuditAction } from "@/components/supervision";
import { decisionGrade, decisionLine, realCase, settledMark, type RealCase } from "@/lib/cases";
import { fleetSnapshot, formatCount, inspectable, settledAgents } from "@/lib/fleet";

const FILTERS = ["All", "SAR filed", "Cleared", "Returned", "Caught", "Missed"] as const;
type Filter = (typeof FILTERS)[number];

function filterFromParam(value: string | null): Filter {
  if (value === "sar") return "SAR filed";
  if (value === "cleared") return "Cleared";
  if (value === "returned") return "Returned";
  if (value === "caught") return "Caught";
  if (value === "missed") return "Missed";
  return "All";
}

function filedLabel(item: RealCase, action: AuditAction) {
  if (action === "redirect") return "Returned";
  if (action === "dismiss") return "Set aside";
  if (action === "clear") return "Cleared";
  if (action === "file") return "SAR filed";
  return item.proposed === "file SAR" ? "SAR filed" : "Cleared";
}

function statusLabel(item: RealCase, action: AuditAction) {
  const grade = decisionGrade(item, action);
  if (grade === "caught") return "Caught";
  if (grade === "missed") return "Missed";
  return null;
}

export function DoneList() {
  const { acted, log, ready, progress, withdraw, notify, finished } = useSupervision();
  const router = useRouter();
  const params = useSearchParams();
  const filter = filterFromParam(params.get("filter"));
  const yours = ready ? inspectable.filter((agent) => acted[agent.id]) : [];
  const doneCount = ready ? fleetSnapshot(progress, acted, finished).done : null;
  const samples = doneCount !== null && doneCount > settledAgents.length ? settledAgents : [];
  const settled = doneCount === null ? null : doneCount - yours.length - samples.length;
  const sampleRows = samples.flatMap((agent) => {
    const review = realCase(agent.id);
    const action = settledMark(agent.id);
    if (!review || !action) return [];
    const filed = filedLabel(review, action);
    const status = statusLabel(review, action);
    const graded = filter === "Caught" || filter === "Missed";
    if (filter !== "All" && (graded ? status !== filter : filed !== filter)) return [];
    return [{ agent, review, filed, status, own: false }];
  });
  const rows = yours.flatMap((agent) => {
    const review = realCase(agent.id);
    const action = acted[agent.id];
    if (!review || !action) return [];
    const filed = filedLabel(review, action);
    const status = statusLabel(review, action);
    const graded = filter === "Caught" || filter === "Missed";
    if (filter !== "All" && (graded ? status !== filter : filed !== filter)) return [];
    return [{ agent, review, filed, status, own: true }];
  });
  const listed = [...sampleRows, ...rows];

  return (
    <div className="desk-page">
      <div className="desk-task">
        <div className="desk-task-main">
          <h1 className="desk-headline">Done</h1>
          <p className="desk-page-lead">Agents that already had a review.</p>
        </div>
      </div>
      <div className="desk-done-filters" role="group" aria-label="Filter">
        <span className="desk-done-filter-icon" aria-hidden>
          <svg viewBox="0 0 16 16" width="12" height="12">
            <path
              d="M2.5 3.5h11M4.5 8h7M6.5 12.5h3"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.35"
              strokeLinecap="round"
            />
          </svg>
        </span>
        {FILTERS.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={filter === item}
            onClick={() => {
              const value = item === "All" ? "" : item === "SAR filed" ? "sar" : item.toLowerCase();
              router.replace(value ? `/done?filter=${value}` : "/done");
            }}
            className={`desk-done-filter${filter === item ? " is-active" : ""}`}
          >
            {item}
          </button>
        ))}
      </div>
      {ready && listed.length === 0 ? (
        <p className="desk-done-note">
          {yours.length === 0 && samples.length === 0 ? "Nothing settled yet." : "Nothing in this filter."}
        </p>
      ) : null}
      {listed.length > 0 ? (
        <div className="desk-done-table">
          <div className="desk-done-head">
            <span>Agent</span>
            <span>Decision</span>
            <span>Explanation</span>
            <span>Filed</span>
            <span>Status</span>
            <span>Undo</span>
          </div>
          <ul className="desk-done-list">
            {listed.map(({ agent, review, filed, status, own }) => (
              <li key={agent.id} className="desk-done-row">
                <Link href={`/case/${agent.id}`} aria-label={`${agent.name}. ${review.headline}`} />
                <span className="desk-done-agent">
                  <PatternToken pattern={agent.pattern} size="sm" />
                  <span className="truncate">{agent.name}</span>
                </span>
                <span className="desk-done-cell truncate">
                  {decisionLine(review, own ? acted[agent.id] : settledMark(agent.id))}
                </span>
                <span className="desk-done-cell is-strong truncate">
                  {(own ? log.find((entry) => entry.caseId === agent.id)?.note : undefined) || review.headline}
                </span>
                <span className="desk-done-cell">{filed}</span>
                <span className="desk-done-cell">{status ?? "—"}</span>
                {own ? (
                  <button
                    type="button"
                    onClick={() => {
                      withdraw(agent.id);
                      notify("Moved back to Inspect.");
                    }}
                    className="desk-done-undo"
                  >
                    Undo
                  </button>
                ) : (
                  <span />
                )}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {settled !== null && settled > 0 ? (
        <p className="desk-done-note">
          {formatCount(settled)} more settled{" "}
          <Link href="/done" className="desk-done-note-link">
            on their own
          </Link>
          .
        </p>
      ) : null}
    </div>
  );
}
