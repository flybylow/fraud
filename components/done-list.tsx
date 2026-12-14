"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AgentAvatar } from "@/components/agent-avatar";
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
  const { acted, log, ready, progress, withdraw, notify } = useSupervision();
  const router = useRouter();
  const params = useSearchParams();
  const filter = filterFromParam(params.get("filter"));
  const yours = ready ? inspectable.filter((agent) => acted[agent.id]) : [];
  const doneCount = ready ? fleetSnapshot(progress, acted).done : null;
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
    <div className="h-full overflow-auto px-5 py-6">
      <h2 className="text-[11px] tracking-[0.16em] text-stone-500 uppercase">Done</h2>
      <div className="mt-3 flex gap-2">
        {FILTERS.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={filter === item}
            onClick={() => {
              const value = item === "All" ? "" : item === "SAR filed" ? "sar" : item.toLowerCase();
              router.replace(value ? `/done?filter=${value}` : "/done");
            }}
            className={`rounded-full px-2.5 py-1 text-xs ${
              filter === item ? "bg-stone-900 text-stone-50" : "text-stone-500 hover:text-stone-900"
            }`}
          >
            {item}
          </button>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-[8.5rem_10rem_minmax(14rem,1fr)_5.5rem_4.5rem_4.5rem] items-end justify-items-start gap-x-4 border border-transparent px-3 text-left text-[11px] tracking-[0.14em] text-stone-400 uppercase">
        <span>Agent</span>
        <span>Decision</span>
        <span>Explanation</span>
        <span>Filed</span>
        <span>Status</span>
        <span>Undo</span>
      </div>
      {ready && listed.length === 0 ? (
        <p className="mt-3 text-sm text-stone-500">{yours.length === 0 && samples.length === 0 ? "Nothing settled yet." : "Nothing in this filter."}</p>
      ) : null}
      <ul className="mt-2 flex flex-col gap-2">
        {listed.map(({ agent, review, filed, status, own }) => (
          <li
            key={agent.id}
            className="relative grid grid-cols-[8.5rem_10rem_minmax(14rem,1fr)_5.5rem_4.5rem_4.5rem] items-center justify-items-start gap-x-4 rounded-md border border-stone-200 px-3 py-2 text-left hover:border-stone-400"
          >
            <Link href={`/case/${agent.id}`} className="absolute inset-0 rounded-md" aria-label={`${agent.name}. ${review.headline}`} />
            <span className="pointer-events-none flex min-w-0 items-center gap-2">
              <AgentAvatar name={agent.name} pattern={agent.pattern} size={22} />
              <span className="truncate text-[11px] tracking-[0.14em] text-stone-500 uppercase">{agent.name}</span>
            </span>
            <span className="pointer-events-none truncate text-sm text-stone-700">
              {decisionLine(review, own ? acted[agent.id] : settledMark(agent.id))}
            </span>
            <span className="pointer-events-none min-w-0 truncate text-sm text-stone-900">
              {(own ? log.find((entry) => entry.caseId === agent.id)?.note : undefined) || review.headline}
            </span>
            <span className="pointer-events-none text-sm text-stone-600">{filed}</span>
            <span className="pointer-events-none text-sm text-stone-600">{status ?? "—"}</span>
            {own ? (
              <button
                type="button"
                onClick={() => {
                  withdraw(agent.id);
                  notify("Moved back to Inspect.");
                }}
                className="relative z-10 text-xs text-stone-500 hover:text-stone-900"
              >
                Undo
              </button>
            ) : (
              <span />
            )}
          </li>
        ))}
      </ul>
      {settled !== null && settled > 0 ? (
        <p className="mt-6 text-sm text-stone-500">{formatCount(settled)} more settled on their own (demo: not shown in this list).</p>
      ) : null}
    </div>
  );
}
