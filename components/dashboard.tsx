"use client";

import Link from "next/link";
import { AgentAvatar } from "@/components/agent-avatar";
import { conductorGroups, decisionGrade, realCase, realCases, type Pattern } from "@/lib/cases";
import { arrivedAgents, FLEET_TOTAL, fleetSnapshot, formatCount, inspectable } from "@/lib/fleet";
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
  pattern,
  headline,
  href,
  mark,
  urgent,
}: {
  name: string;
  pattern: Pattern;
  headline: string;
  href: string;
  mark: string;
  urgent: boolean;
}) {
  return (
    <Link href={href} title={headline} className="block min-w-0 rounded-md border border-stone-800 bg-white px-3 py-2">
      <span className="flex items-center justify-between gap-3">
        <span className="flex min-w-0 items-center gap-2">
          <AgentAvatar name={name} pattern={pattern} size={22} />
          <span className="truncate text-[11px] tracking-[0.14em] text-stone-500 uppercase">{name}</span>
        </span>
        <span className={`shrink-0 text-[11px] ${urgent ? "text-[#9a3412]" : "text-stone-500"}`}>{mark}</span>
      </span>
      <span className="mt-1 block truncate font-serif text-lg leading-snug text-stone-900">{headline}</span>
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
  const { acted, ready, progress, playing, start, pause } = useSupervision();
  const { caught, missed } = catchScore(acted);
  const present = new Set(arrivedAgents(progress).map((agent) => agent.id));
  const open = ready ? fleetSnapshot(progress, acted).waiting : null;
  const groups = ready
    ? conductorGroups().flatMap((group) => {
        const members = group.items.flatMap((review) => {
          const agent = inspectable.find((item) => item.id === review.id);
          if (!agent || !present.has(agent.id)) return [];
          return [{ agent, review, action: acted[agent.id] }];
        });
        if (members.length < 2 || members.every((member) => member.action)) return [];
        return [{ ...group, members }];
      })
    : [];
  const placed = new Set<string>();
  const rows = ready
    ? arrivedAgents(progress).flatMap((agent): Array<
        | { kind: "pattern"; group: (typeof groups)[number] }
        | { kind: "agent"; agent: (typeof inspectable)[number] }
      > => {
        if (placed.has(agent.id)) return [];
        const group = groups.find((item) => item.members.some((member) => member.agent.id === agent.id));
        if (group) {
          for (const member of group.members) placed.add(member.agent.id);
          return [{ kind: "pattern" as const, group }];
        }
        if (acted[agent.id]) return [];
        return [{ kind: "agent" as const, agent }];
      })
    : null;
  const opening = ready && progress < 0.15;
  const openingFade = progress <= 0.04 ? 1 : Math.max(0, 1 - (progress - 0.04) / 0.1);

  const finished = rows !== null && rows.length === 0 && progress >= 1;

  if (finished) {
    return (
      <div className="flex h-full items-center justify-center px-6">
        <div className="flex max-w-sm flex-col items-center text-center">
          <AgentAvatar name="Guide" guide size={64} />
          <h1 className="mt-4 font-serif text-3xl leading-tight tracking-tight text-stone-900">Nothing to inspect.</h1>
          <p className="mt-3 text-sm leading-5 text-stone-500">
            Finished work is in{" "}
            <Link href="/done" className="text-stone-900 underline decoration-stone-300 underline-offset-2">
              Done
            </Link>
            .
          </p>
          <div className="mt-8 flex gap-8">
            <Link href="/done?filter=caught" className="text-xs text-stone-900 underline decoration-stone-300 underline-offset-2">
              Caught <span className="tabular-nums">({caught})</span>
            </Link>
            <Link href="/done?filter=missed" className="text-xs text-stone-900 underline decoration-stone-300 underline-offset-2">
              Missed <span className="tabular-nums">({missed})</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (opening) {
    return (
      <div className={`flex h-full items-center justify-center px-6 ${playing ? "pointer-events-none" : ""}`} style={{ opacity: openingFade }}>
        <div className="flex max-w-sm flex-col items-center text-center">
          <AgentAvatar name="Guide" guide size={64} />
          <h1 className="mt-4 font-serif text-3xl leading-tight tracking-tight text-stone-900">Agents are ready to analyze.</h1>
          <p className="mt-4 font-serif text-2xl tracking-tight text-stone-900 tabular-nums">{formatCount(FLEET_TOTAL)} records.</p>
          <p className="mt-3 text-sm leading-5 text-stone-500">Potential fraudsters will be shown here.</p>
          <button
            type="button"
            onClick={(event) => {
              const box = event.currentTarget.getBoundingClientRect();
              start({ x: box.left, y: box.top, w: box.width, h: box.height });
            }}
            className={`mt-8 rounded-md bg-stone-900 px-3 py-3 text-sm text-stone-50 ${playing ? "opacity-0" : ""}`}
          >
            Start analyzing
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-auto px-5 py-6">
      {ready && progress < 1 ? (
        <button
          type="button"
          onClick={() => (playing ? pause() : start())}
          className="mb-6 text-xs text-stone-500 hover:text-stone-900"
        >
          {playing ? "Pause" : "Start analyzing"}
        </button>
      ) : null}
      <div className="grid items-start gap-8 md:grid-cols-[minmax(0,1fr)_12rem]">
      <div>
      {rows === null || (rows.length === 0 && progress < 1) ? null : rows.length > 0 || open?.length === 0 ? (
        <h2 className="text-[11px] tracking-[0.16em] text-stone-500 uppercase">Agents to inspect</h2>
      ) : null}
      {rows === null || rows.length === 0 ? null : (
      <ul className="mt-3 flex flex-col gap-2">
        {rows.map((row) => {
          if (row.kind === "pattern") {
            const { group } = row;
            return (
              <li key={group.pattern} className="rounded-md border border-stone-300 bg-stone-100 px-3 py-2">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="shrink-0 rounded-full border border-stone-300 bg-white px-2 py-0.5 text-[11px] text-stone-600">
                    Repeating pattern
                  </span>
                  <p className="truncate text-sm text-stone-600">
                    {group.seen.charAt(0).toUpperCase() + group.seen.slice(1)}
                  </p>
                </div>
                <ul className="mt-2 grid grid-cols-2 gap-2">
                  {group.members.map(({ agent, review, action }) => {
                    const mark = decisionMark(review, action);
                    return (
                      <li key={agent.id} className="min-w-0">
                        <CaseLink
                          name={agent.name}
                          pattern={agent.pattern}
                          headline={review.headline}
                          href={`/case/${agent.id}`}
                          mark={mark.label}
                          urgent={mark.urgent}
                        />
                      </li>
                    );
                  })}
                </ul>
              </li>
            );
          }
          const review = realCase(row.agent.id);
          if (!review) return null;
          return (
            <li key={row.agent.id} className="min-w-0">
              <CaseLink
                name={row.agent.name}
                pattern={row.agent.pattern}
                headline={review.headline}
                href={`/case/${row.agent.id}`}
                mark="Needs inspection"
                urgent
              />
            </li>
          );
        })}
      </ul>
      )}
      </div>
      <div>
      <h2 className="text-[11px] tracking-[0.16em] text-stone-500 uppercase">Your statistics</h2>
      <section className="mt-3 border border-stone-300 bg-white px-3 py-2">
        <div className="flex flex-col gap-2">
          <div>
            <Link href="/done?filter=caught" className="text-xs text-stone-900 underline decoration-stone-300 underline-offset-2">
              Caught{ready ? <span className="tabular-nums"> ({caught})</span> : null}
            </Link>
            <p className="text-[11px] leading-snug text-stone-500">A wrong proposal you sent back.</p>
          </div>
          <div>
            <Link href="/done?filter=missed" className="text-xs text-stone-900 underline decoration-stone-300 underline-offset-2">
              Missed{ready ? <span className="tabular-nums"> ({missed})</span> : null}
            </Link>
            <p className="text-[11px] leading-snug text-stone-500">A wrong proposal you accepted.</p>
          </div>
        </div>
      </section>
      </div>
      </div>
    </div>
  );
}
