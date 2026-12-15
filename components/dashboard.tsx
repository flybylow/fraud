"use client";

import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { AgentAvatar } from "@/components/agent-avatar";
import { InfoTip } from "@/components/info-tip";
import { Logo } from "@/components/logo";
import { PatternToken } from "@/components/pattern-token";
import { conductorGroups, decisionGrade, realCase, realCases, type Pattern } from "@/lib/cases";
import { arrivedAgents, FLEET_TOTAL, fleetSnapshot, formatCount, inspectable } from "@/lib/fleet";
import { restartBeginning, useSupervision, type AuditAction } from "@/components/supervision";

const PREMISE = "Some agent proposals are wrong. People can correct them.";

function PremiseInfo({ className }: { className?: string }) {
  return (
    <InfoTip label="About this desk" className={className}>
      {PREMISE}
    </InfoTip>
  );
}

function decisionMark(item: { proposed: "file SAR" | "clear" }, action: AuditAction | undefined) {
  if (!action) return { label: "Review", urgent: true };
  if (action === "redirect") return { label: "Returned", urgent: false };
  if (action === "dismiss") return { label: "Set aside", urgent: false };
  if (action === "clear" || (action === "approve" && item.proposed === "clear")) return { label: "Cleared", urgent: false };
  return { label: "SAR filed", urgent: false };
}

function StatusMark({ label, urgent }: { label: string; urgent: boolean }) {
  return (
    <span className={`desk-status ${urgent ? "" : "is-muted"}`}>
      {urgent ? <span className="desk-dot" /> : null}
      {label}
    </span>
  );
}

function CaseRow({
  pattern,
  headline,
  href,
  mark,
  urgent,
}: {
  pattern: Pattern;
  headline: string;
  href: string;
  mark: string;
  urgent: boolean;
}) {
  return (
    <Link href={href} title={headline} className="desk-row desk-row-link">
      <PatternToken pattern={pattern} />
      <p className="desk-agent-text">{headline}</p>
      <StatusMark label={mark} urgent={urgent} />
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
  const { acted, ready, progress, playing, start, pause, finished: settled } = useSupervision();
  const { caught, missed } = catchScore(acted);
  const present = new Set(arrivedAgents(progress).map((agent) => agent.id));
  const open = ready ? fleetSnapshot(progress, acted, settled).waiting : null;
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
      <div className="desk-opening">
        <AgentAvatar name="Guide" guide size={64} />
        <h1>Nothing to inspect.</h1>
        <p className="desk-lead">
          Finished work is in{" "}
          <Link href="/done" className="underline decoration-[var(--br-hairline)] underline-offset-2" style={{ color: "var(--br-ink)" }}>
            Done
          </Link>
          .
        </p>
        <div className="mt-8 flex gap-8">
          <Link href="/done?filter=caught" className="desk-stat-key" style={{ fontSize: 16 }}>
            Caught <span className="tabular-nums">({caught})</span>
          </Link>
          <Link href="/done?filter=missed" className="desk-stat-key" style={{ fontSize: 16 }}>
            Missed <span className="tabular-nums">({missed})</span>
          </Link>
        </div>
      </div>
    );
  }

  if (opening) {
    return (
      <div className={`desk-opening ${playing ? "pointer-events-none" : ""}`} style={{ opacity: openingFade }}>
        <span className="desk-opening-mark" aria-hidden>
          <Logo variant="mark" size={36} tone="light" title="" />
        </span>
        <h1>You supervise agents that detect fraud</h1>
        <p className="desk-lead">
          A fleet works the payments on its own.
          <br />
          Some agent proposals are wrong, people can correct them.
        </p>
        <p className="desk-records">{formatCount(FLEET_TOTAL)} records.</p>
        <button
          type="button"
          onClick={(event) => {
            const box = event.currentTarget.getBoundingClientRect();
            start({ x: box.left, y: box.top, w: box.width, h: box.height });
          }}
          className={`desk-start ${playing ? "opacity-0" : ""}`}
        >
          Start analyzing
        </button>
      </div>
    );
  }

  return (
    <div className="desk-page">
      <div className="desk-task">
        <div className="desk-task-main">
          <div className="desk-headline-row">
            <h1 className="desk-headline">Inspect</h1>
            <PremiseInfo className="desk-info-tip" />
          </div>
          <p className="desk-page-lead">Cases waiting for your decision.</p>
          {ready && progress < 1 ? (
            <button type="button" onClick={() => (playing ? pause() : start())} className="desk-pause">
              {playing ? "Pause" : "Start analyzing"}
            </button>
          ) : null}
        </div>
        <button type="button" onClick={() => restartBeginning()} className="desk-restart" aria-label="Analyze">
          <RefreshCw size={14} strokeWidth={1.6} aria-hidden />
          Analyze
        </button>
      </div>

      <div className="desk-desk">
        <section aria-label="Inspect">
          {rows === null || rows.length === 0 ? null : (
            <div className="desk-grid">
              <div className="desk-grid-head" aria-hidden>
                <span>#</span>
                <span>Pattern</span>
                <span>Status</span>
              </div>
              {rows.map((row) => {
                if (row.kind === "pattern") {
                  const { group } = row;
                  return (
                    <div key={group.pattern} className="desk-twin">
                      <p className="desk-twin-label">
                        <span className="desk-pill">Repeating</span>
                        <span className="desk-cluster-name">
                          {group.seen.charAt(0).toUpperCase() + group.seen.slice(1)}
                        </span>
                      </p>
                      {group.members.map(({ agent, review, action }) => {
                        const mark = decisionMark(review, action);
                        return (
                          <Link
                            key={agent.id}
                            href={`/case/${agent.id}`}
                            title={review.headline}
                            className="desk-row desk-row-link desk-twin-row"
                          >
                            <PatternToken pattern={agent.pattern} />
                            <p className="desk-agent-text">{review.headline}</p>
                            <StatusMark label={mark.label} urgent={mark.urgent} />
                          </Link>
                        );
                      })}
                    </div>
                  );
                }
                const review = realCase(row.agent.id);
                if (!review) return null;
                return (
                  <CaseRow
                    key={row.agent.id}
                    pattern={row.agent.pattern}
                    headline={review.headline}
                    href={`/case/${row.agent.id}`}
                    mark="Review"
                    urgent
                  />
                );
              })}
            </div>
          )}
        </section>

        <aside className="desk-stats" aria-label="Your statistics">
          <p className="desk-eyebrow">Your statistics</p>
          <div className="desk-stat">
            <p className="desk-stat-key">
              <Link href="/done?filter=caught">
                Caught{ready ? <span className="tabular-nums"> ({caught})</span> : null}
              </Link>
            </p>
            <p className="desk-stat-desc">A wrong proposal you sent back.</p>
          </div>
          <div className="desk-stat">
            <p className="desk-stat-key">
              <Link href="/done?filter=missed">
                Missed{ready ? <span className="tabular-nums"> ({missed})</span> : null}
              </Link>
            </p>
            <p className="desk-stat-desc">A wrong proposal you accepted.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
