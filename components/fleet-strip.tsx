"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AgentAvatar } from "@/components/agent-avatar";
import { PresetsDrawer } from "@/components/presets-drawer";
import { conductorGroups } from "@/lib/cases";
import { fleet, inspectable } from "@/lib/fleet";
import { useSupervision, type AuditAction } from "@/components/supervision";

function stepTarget(
  acted: Record<string, AuditAction>,
  currentId: string | null,
  direction: -1 | 1,
) {
  const open = inspectable.filter((agent) => !acted[agent.id] || agent.id === currentId);
  if (open.length === 0) return null;
  const index = open.findIndex((agent) => agent.id === currentId);
  const from = index === -1 ? (direction === 1 ? -1 : 0) : index;
  const next = open[(from + direction + open.length) % open.length];
  if (!next || next.id === currentId) return null;
  return next.id;
}

export function FleetStrip() {
  const { acted, ready } = useSupervision();
  const pathname = usePathname();
  const router = useRouter();
  const waitingAgents = ready ? inspectable.filter((agent) => !acted[agent.id]) : [];
  const working = ready ? fleet.filter((agent) => agent.state === "running" && !acted[agent.id]) : [];
  const decided = ready ? fleet.length - waitingAgents.length - working.length : null;
  const currentId = pathname.startsWith("/case/") ? decodeURIComponent(pathname.slice("/case/".length)) : null;
  const workId = pathname.startsWith("/work/") ? decodeURIComponent(pathname.slice("/work/".length)) : null;
  const [presets, setPresets] = useState(false);
  const [move, setMove] = useState<"to-done" | "to-inspect" | null>(null);
  const [tick, setTick] = useState(0);
  const [ghostId, setGhostId] = useState<string | null>(null);
  const [arrivedId, setArrivedId] = useState<string | null>(null);
  const previous = useRef<{ inspect: number; done: number; ids: string[] } | null>(null);
  const waitingKey = waitingAgents.map((agent) => agent.id).join(",");

  useEffect(() => {
    if (!ready || decided === null) return;
    const ids = waitingKey ? waitingKey.split(",") : [];
    const next = { inspect: ids.length, done: decided, ids };
    const prior = previous.current;
    previous.current = next;
    if (!prior) return;
    if (next.inspect < prior.inspect && next.done > prior.done) {
      setGhostId(prior.ids.find((id) => !ids.includes(id)) ?? null);
      setArrivedId(null);
      setMove("to-done");
      setTick((value) => value + 1);
      return;
    }
    if (next.inspect > prior.inspect && next.done < prior.done) {
      setGhostId(null);
      setArrivedId(ids.find((id) => !prior.ids.includes(id)) ?? null);
      setMove("to-inspect");
      setTick((value) => value + 1);
    }
  }, [ready, waitingKey, decided]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const typing = Boolean(
        target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable),
      );
      if (event.key === "Escape") {
        if (typing) return;
        if (presets) {
          setPresets(false);
          return;
        }
        router.push("/");
        return;
      }
      if (!ready || typing || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
      event.preventDefault();
      const nextId = stepTarget(acted, currentId, event.key === "ArrowRight" ? 1 : -1);
      if (nextId) router.push(`/case/${nextId}`);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [acted, currentId, presets, ready, router]);

  const groups = conductorGroups();
  const conductorLabel = groups.length === 1 ? "Same shape" : String(groups.length);
  const ghost = ghostId ? inspectable.find((agent) => agent.id === ghostId) : undefined;
  const inspectRow = ghost ? [...waitingAgents, ghost].sort((a, b) => a.name.localeCompare(b.name)) : waitingAgents;
  const countClass = (role: "inspect" | "done") => {
    if (move === "to-done") return role === "inspect" ? "handoff-first" : "handoff-second";
    if (move === "to-inspect") return role === "done" ? "handoff-first" : "handoff-second";
    return "";
  };

  return (
    <header className="flex shrink-0 items-center gap-6 overflow-x-auto border-b border-stone-200/80 px-5 py-3">
      <Link href="/" className="sticky left-0 shrink-0 bg-[#f6f3ee] pr-2 font-serif text-xl leading-none tracking-tight text-stone-900">
        Fraudster
      </Link>
      <div className="ml-auto flex shrink-0 items-start gap-6">
        <Link
          href="/conduct"
          aria-current={pathname === "/conduct" ? "page" : undefined}
          className={`rounded-md ${pathname === "/conduct" ? "ring-2 ring-stone-900 ring-offset-2 ring-offset-[#f6f3ee]" : ""}`}
        >
          <p className="text-xs text-stone-500">Conductor</p>
          <div className="mt-2 flex min-h-7 items-center text-[11px] text-stone-700">{conductorLabel}</div>
        </Link>
        <div>
          <p className="text-xs text-stone-500">
            Inspect{ready ? <span key={`inspect-${tick}`} className={`inline-block origin-center tabular-nums ${countClass("inspect")}`}> ({waitingAgents.length})</span> : null}
          </p>
          <div className="mt-2 flex min-h-7 items-center gap-2">
            {inspectRow.map((agent) => (
              <button
                key={agent.id}
                type="button"
                aria-label={`${agent.name}, needs inspection`}
                onClick={() => router.push(`/case/${agent.id}`)}
                onAnimationEnd={() => {
                  if (agent.id === ghostId) setGhostId(null);
                }}
                className={`flex cursor-pointer items-center gap-1.5 rounded-full bg-white py-0.5 pr-2 pl-0.5 ${
                  agent.id === ghostId ? "chip-leave" : ""
                } ${agent.id === arrivedId ? "chip-arrive" : ""} ${
                  agent.id === currentId ? "ring-2 ring-stone-900 ring-offset-2 ring-offset-[#f6f3ee]" : ""
                }`}
              >
                <AgentAvatar name={agent.name} size={28} />
                <span className="text-[11px] tabular-nums text-stone-700">{agent.name.replace("Agent ", "")}</span>
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="text-xs text-stone-500">
            Running{ready ? <span className="tabular-nums"> ({working.length})</span> : null}
          </p>
          <div className="mt-2 flex min-h-7 items-center gap-1">
            {working.map((agent) => (
              <button
                key={agent.id}
                type="button"
                aria-label={`${agent.name}, still running`}
                aria-current={agent.id === workId ? "page" : undefined}
                onClick={() => router.push(`/work/${agent.id}`)}
                className={`h-3.5 w-3.5 cursor-pointer rounded-[3px] bg-stone-500 hover:bg-stone-700 ${
                  agent.id === workId ? "ring-2 ring-stone-900 ring-offset-2 ring-offset-[#f6f3ee]" : ""
                }`}
              />
            ))}
          </div>
        </div>
        <Link
          href="/done"
          aria-current={pathname === "/done" ? "page" : undefined}
          className={`rounded-md ${pathname === "/done" ? "ring-2 ring-stone-900 ring-offset-2 ring-offset-[#f6f3ee]" : ""}`}
        >
          <p className="text-xs text-stone-500">
            Done{decided !== null ? <span key={`done-${tick}`} className={`inline-block origin-center tabular-nums ${countClass("done")}`}> ({decided})</span> : null}
          </p>
          <div className="mt-2 flex min-h-7 items-center">
            <span key={`tile-${tick}`} className={`inline-block h-3.5 w-3.5 origin-center rounded-[3px] bg-stone-300 ${move === "to-done" ? "tile-second" : move === "to-inspect" ? "tile-first" : ""}`} />
          </div>
        </Link>
        <button
          type="button"
          aria-label="Presets"
          aria-expanded={presets}
          onClick={() => setPresets(true)}
          className="self-center cursor-pointer"
        >
          <AgentAvatar name="Presets" size={28} />
        </button>
      </div>
      <PresetsDrawer open={presets} onClose={() => setPresets(false)} />
    </header>
  );
}
