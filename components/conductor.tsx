"use client";

import Link from "next/link";
import { AgentAvatar } from "@/components/agent-avatar";
import { conductorGroups, decisionLine, type RealCase } from "@/lib/cases";
import { inspectable } from "@/lib/fleet";
import { useSupervision, type AuditAction } from "@/components/supervision";

function yourWord(item: RealCase, action: AuditAction) {
  if (action === "redirect") return "Returned";
  if (action === "dismiss") return "Set aside";
  if (action === "clear" || (action === "approve" && item.proposed === "clear")) return "Cleared";
  return "SAR filed";
}

function stillNeed(waiting: number) {
  if (waiting === 0) return "None still need you.";
  if (waiting === 1) return "One still needs you.";
  return `${waiting} still need you.`;
}

export function Conductor() {
  const { acted, ready } = useSupervision();
  const groups = conductorGroups();

  return (
    <div className="h-full overflow-auto px-5 py-6">
      <h2 className="text-[11px] tracking-[0.16em] text-stone-500 uppercase">Conductor</h2>
      <p className="mt-3 max-w-xl text-sm leading-5 text-stone-600">
        A group is two cases of the same shape. Open one to decide it.
      </p>
      {groups.map((group) => {
        const members = group.items.flatMap((review) => {
          const agent = inspectable.find((item) => item.id === review.id);
          return agent ? [{ agent, review }] : [];
        });
        const calls = members.map(({ agent, review }) =>
          review.proposed === "file SAR"
            ? `${agent.name} wants a suspicious activity report`
            : `${agent.name} says it is not suspicious`,
        );
        const waiting = ready ? members.filter(({ agent }) => !acted[agent.id]).length : null;
        return (
          <section key={group.pattern} className="mt-8 max-w-xl">
            <h3 className="font-serif text-xl leading-snug text-stone-900">
              {group.seen.charAt(0).toUpperCase() + group.seen.slice(1)}.
            </h3>
            <p className="mt-2 text-sm leading-5 text-stone-700">
              {members.length === 2 ? "Two" : members.length} agents each saw {group.seen}. {calls.join(". ")}.
              {waiting === null ? null : ` ${stillNeed(waiting)}`}
            </p>
            <ul className="mt-3 flex flex-col gap-2">
              {members.map(({ agent, review }) => {
                const action = ready ? acted[agent.id] : undefined;
                return (
                  <li key={agent.id}>
                    <Link href={`/case/${agent.id}`} className="block rounded-md border border-stone-800 bg-white px-3 py-2">
                      <span className="flex items-center justify-between gap-3">
                        <span className="flex items-center gap-2">
                          <AgentAvatar name={agent.name} size={22} />
                          <span className="text-[11px] tracking-[0.14em] text-stone-500 uppercase">{agent.name}</span>
                        </span>
                        {action ? (
                          <span className="text-[11px] text-stone-500">{yourWord(review, action)}</span>
                        ) : ready ? (
                          <span className="text-[11px] text-[#9a3412]">Needs inspection</span>
                        ) : null}
                      </span>
                      <span className="mt-1 block font-serif text-lg leading-snug text-stone-900">{review.headline}</span>
                      <span className="mt-1 block text-sm text-stone-600">{decisionLine(review)}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
