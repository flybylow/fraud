"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AgentAvatar } from "@/components/agent-avatar";
import { useSupervision, type AuditAction } from "@/components/supervision";
import { decisionGrade, realCase, type RealCase } from "@/lib/cases";
import { fleet, inspectable } from "@/lib/fleet";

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

function proposalLine(item: RealCase) {
  return item.proposed === "file SAR" ? "Suspicious activity report." : "Not suspicious.";
}

function filedLabel(item: RealCase, action: AuditAction) {
  if (action === "redirect") return "Returned";
  if (action === "dismiss") return "Set aside";
  return item.proposed === "file SAR" ? "SAR filed" : "Cleared";
}

function statusLabel(item: RealCase, action: AuditAction) {
  const grade = decisionGrade(item, action);
  if (grade === "caught") return "Caught";
  if (grade === "missed") return "Missed";
  return null;
}

export function DoneList() {
  const { acted, ready, withdraw, notify } = useSupervision();
  const router = useRouter();
  const params = useSearchParams();
  const filter = filterFromParam(params.get("filter"));
  const yours = ready ? inspectable.filter((agent) => acted[agent.id]) : [];
  const settled = fleet.filter((agent) => agent.state === "done").length;
  const rows = yours.flatMap((agent) => {
    const review = realCase(agent.id);
    const action = acted[agent.id];
    if (!review || !action) return [];
    const filed = filedLabel(review, action);
    const status = statusLabel(review, action);
    const graded = filter === "Caught" || filter === "Missed";
    if (filter !== "All" && (graded ? status !== filter : filed !== filter)) return [];
    return [{ agent, review, filed, status }];
  });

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
      <div className="mt-3 grid grid-cols-[8.5rem_10rem_minmax(14rem,1fr)_5.5rem_4.5rem_auto] gap-x-4 px-3 text-[11px] tracking-[0.14em] text-stone-400 uppercase">
        <span>Agent</span>
        <span>Decision</span>
        <span>Explanation</span>
        <span>Filed</span>
        <span>Status</span>
        <span className="sr-only">Undo</span>
      </div>
      {ready && yours.length === 0 ? <p className="mt-3 text-sm text-stone-500">Nothing you decided yet.</p> : null}
      {ready && yours.length > 0 && rows.length === 0 ? (
        <p className="mt-3 text-sm text-stone-500">Nothing in this filter.</p>
      ) : null}
      <ul className="mt-2 flex flex-col gap-2">
        {rows.map(({ agent, review, filed, status }) => (
          <li
            key={agent.id}
            className="grid grid-cols-[8.5rem_10rem_minmax(14rem,1fr)_5.5rem_4.5rem_auto] items-center gap-x-4 rounded-md border border-stone-200 px-3 py-2"
          >
            <Link href={`/case/${agent.id}`} className="flex min-w-0 items-center gap-2">
              <AgentAvatar name={agent.name} size={22} />
              <span className="truncate text-[11px] tracking-[0.14em] text-stone-500 uppercase">{agent.name}</span>
            </Link>
            <span className="truncate text-sm text-stone-700">{proposalLine(review)}</span>
            <Link href={`/case/${agent.id}`} className="truncate text-sm text-stone-900">
              {review.headline}
            </Link>
            <span className="text-sm text-stone-600">{filed}</span>
            <span className="text-sm text-stone-900">{status ?? "—"}</span>
            <button
              type="button"
                  onClick={() => {
                    withdraw(agent.id);
                    notify("Moved back to Inspect.");
                  }}
              className="text-xs text-stone-500 hover:text-stone-900"
            >
              Undo
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-sm text-stone-500">{settled} settled on their own.</p>
    </div>
  );
}
