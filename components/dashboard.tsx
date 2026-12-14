"use client";

import Link from "next/link";
import { AgentAvatar } from "@/components/agent-avatar";
import { conductorGroups, decisionGrade, realCase, realCases } from "@/lib/cases";
import { inspectable } from "@/lib/fleet";
import { useSupervision, type AuditAction } from "@/components/supervision";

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

  return (
    <div className="h-full overflow-auto px-5 py-6">
      <div className="grid items-start gap-8 md:grid-cols-[minmax(0,1fr)_minmax(16rem,22rem)]">
      <div>
      <h2 className="text-[11px] tracking-[0.16em] text-stone-500 uppercase">Agents to check</h2>
      {open === null ? null : open.length === 0 ? (
        <p className="mt-3 text-sm text-stone-500">Nothing to check.</p>
      ) : (
      <ul className="mt-3 flex flex-col gap-2">
        {open.map((agent) => {
          const review = realCase(agent.id);
          if (!review) return null;
          return (
            <li key={agent.id}>
              <Link
                href={`/case/${agent.id}`}
                className="block rounded-md border border-stone-800 bg-white px-3 py-2"
              >
                <span className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2">
                    <AgentAvatar name={agent.name} size={22} />
                    <span className="text-[11px] tracking-[0.14em] text-stone-500 uppercase">{agent.name}</span>
                  </span>
                  <span className="text-[11px] text-[#9a3412]">Needs inspection</span>
                </span>
                <span className="mt-1 block font-serif text-lg leading-snug text-stone-900">{review.headline}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      )}
      </div>
      <div className="flex flex-col gap-6">
      {conductorGroups().map((group) => {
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
        const still =
          waiting === null ? "" : waiting === 0 ? " None still need you." : waiting === 1 ? " One still needs you." : ` ${waiting} still need you.`;
        return (
          <section key={group.pattern} className="border border-stone-300 bg-white px-4 py-3">
            <h2 className="text-[11px] tracking-[0.16em] text-stone-500 uppercase">Same shape</h2>
            <Link href="/conduct" className="mt-2 block">
              <span className="block font-serif text-lg leading-snug text-stone-900">
                {group.seen.charAt(0).toUpperCase() + group.seen.slice(1)}.
              </span>
              <span className="mt-1 block text-sm leading-5 text-stone-700">
                {members.length === 2 ? "Two" : members.length} agents each saw this. {calls.join(". ")}.{still}
              </span>
            </Link>
          </section>
        );
      })}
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
