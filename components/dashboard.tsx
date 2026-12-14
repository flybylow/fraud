"use client";

import Link from "next/link";
import { AgentAvatar } from "@/components/agent-avatar";
import { conductorGroups, decisionGrade, realCase, realCases } from "@/lib/cases";
import { inspectable } from "@/lib/fleet";
import { useSupervision, type AuditAction } from "@/components/supervision";

function decisionMark(item: { proposed: "file SAR" | "clear" }, action: AuditAction | undefined) {
  if (!action) return { label: "Needs inspection", urgent: true };
  if (action === "redirect") return { label: "Returned", urgent: false };
  if (action === "dismiss") return { label: "Set aside", urgent: false };
  if (action === "clear" || (action === "approve" && item.proposed === "clear")) return { label: "Cleared", urgent: false };
  return { label: "SAR filed", urgent: false };
}

function CaseLink({
  name,
  headline,
  href,
  mark,
  urgent,
}: {
  name: string;
  headline: string;
  href: string;
  mark: string;
  urgent: boolean;
}) {
  return (
    <Link href={href} className="block rounded-md border border-stone-800 bg-white px-3 py-2">
      <span className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2">
          <AgentAvatar name={name} size={22} />
          <span className="text-[11px] tracking-[0.14em] text-stone-500 uppercase">{name}</span>
        </span>
        <span className={`text-[11px] ${urgent ? "text-[#9a3412]" : "text-stone-500"}`}>{mark}</span>
      </span>
      <span className="mt-1 block font-serif text-lg leading-snug text-stone-900">{headline}</span>
    </Link>
  );
}

function catchScore(acted: Record<string, AuditAction>) {
  let caught = 0;
  let missed = 0;
  for (const item of realCases) {
    const action = acted[item.id];
    if (!action) continue;
    const grade = decisionGrade(item, action);
    if (grade === "caught") caught += 1;
    if (grade === "missed") missed += 1;
  }
  return { caught, missed };
}

export function Dashboard() {
  const { acted, ready } = useSupervision();
  const { caught, missed } = catchScore(acted);
  const open = ready ? inspectable.filter((agent) => !acted[agent.id]) : null;
  const groups = ready
    ? conductorGroups().flatMap((group) => {
        const members = group.items.flatMap((review) => {
          const agent = inspectable.find((item) => item.id === review.id);
          if (!agent) return [];
          return [{ agent, review, action: acted[agent.id] }];
        });
        if (members.every((member) => member.action)) return [];
        return [{ ...group, members }];
      })
    : [];
  const grouped = new Set(groups.flatMap((group) => group.members.map((member) => member.agent.id)));
  const queue = open ? open.filter((agent) => !grouped.has(agent.id)) : null;

  return (
    <div className="h-full overflow-auto px-5 py-6">
      {groups.length === 0 ? null : (
        <section className="mb-8 max-w-3xl border border-stone-300 bg-white px-4 py-3">
          <h2 className="text-[11px] tracking-[0.16em] text-stone-500 uppercase">Repeating patterns</h2>
          {groups.map((group) => (
            <div key={group.pattern} className="mt-3">
              <p className="font-serif text-lg leading-snug text-stone-900">
                {group.seen.charAt(0).toUpperCase() + group.seen.slice(1)}.
              </p>
              <ul className="mt-2 flex flex-col gap-2">
                {group.members.map(({ agent, review, action }) => {
                  const mark = decisionMark(review, action);
                  return (
                    <li key={agent.id}>
                      <CaseLink
                        name={agent.name}
                        headline={review.headline}
                        href={`/case/${agent.id}`}
                        mark={mark.label}
                        urgent={mark.urgent}
                      />
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </section>
      )}
      <div className="grid items-start gap-8 md:grid-cols-[minmax(0,1fr)_minmax(16rem,22rem)]">
      <div>
      {queue === null || queue.length > 0 || open?.length === 0 ? (
        <h2 className="text-[11px] tracking-[0.16em] text-stone-500 uppercase">Agents to check</h2>
      ) : null}
      {queue === null ? null : queue.length === 0 ? (
        open !== null && open.length === 0 ? <p className="mt-3 text-sm text-stone-500">Nothing to check.</p> : null
      ) : (
      <ul className="mt-3 flex flex-col gap-2">
        {queue.map((agent) => {
          const review = realCase(agent.id);
          if (!review) return null;
          return (
            <li key={agent.id}>
              <CaseLink
                name={agent.name}
                headline={review.headline}
                href={`/case/${agent.id}`}
                mark="Needs inspection"
                urgent
              />
            </li>
          );
        })}
      </ul>
      )}
      </div>
      <div className="flex flex-col gap-6">
      <section className="border border-stone-300 bg-white px-4 py-3">
        <h2 className="text-[11px] tracking-[0.16em] text-stone-500 uppercase">You</h2>
        <div className="mt-3 grid grid-cols-2 gap-6">
          <div>
            <Link href="/done?filter=caught" className="text-sm text-stone-900 underline decoration-stone-300 underline-offset-4">
              Caught{ready ? <span className="tabular-nums"> ({caught})</span> : null}
            </Link>
            <p className="mt-1 text-xs leading-snug text-stone-500">A wrong proposal you sent back.</p>
          </div>
          <div>
            <Link href="/done?filter=missed" className="text-sm text-stone-900 underline decoration-stone-300 underline-offset-4">
              Missed{ready ? <span className="tabular-nums"> ({missed})</span> : null}
            </Link>
            <p className="mt-1 text-xs leading-snug text-stone-500">A wrong proposal you accepted.</p>
          </div>
        </div>
      </section>
      </div>
      </div>
    </div>
  );
}
