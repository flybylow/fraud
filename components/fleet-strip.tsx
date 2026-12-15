"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AgentAvatar } from "@/components/agent-avatar";
import { PresetsDrawer } from "@/components/presets-drawer";
import { fleetSnapshot, formatCount, inspectable } from "@/lib/fleet";
import { useSupervision } from "@/components/supervision";

function stepTarget(open: { id: string }[], currentId: string | null, direction: -1 | 1) {
  if (open.length === 0) return null;
  const index = open.findIndex((agent) => agent.id === currentId);
  const from = index === -1 ? (direction === 1 ? -1 : 0) : index;
  const next = open[(from + direction + open.length) % open.length];
  if (!next || next.id === currentId) return null;
  return next.id;
}

export function FleetStrip() {
  const { acted, ready, progress, playing, pause } = useSupervision();
  const pathname = usePathname();
  const router = useRouter();
  const started = playing || progress > 0;
  const snapshot = started ? fleetSnapshot(progress, acted) : { running: 0, done: 0, waiting: [] };
  const waitingAgents = ready ? snapshot.waiting : [];
  const running = ready ? snapshot.running : null;
  const decided = ready ? snapshot.done : null;
  const currentId = pathname.startsWith("/case/") ? decodeURIComponent(pathname.slice("/case/".length)) : null;
  const [presets, setPresets] = useState(false);
  const [move, setMove] = useState<"to-done" | "to-inspect" | "arrival" | null>(null);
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
      return;
    }
    const added = next.ids.find((id) => !prior.ids.includes(id));
    if (added) {
      setArrivedId(added);
      if (playing) {
        setGhostId(null);
        setMove("arrival");
        setTick((value) => value + 1);
      }
    }
  }, [playing, ready, waitingKey, decided]);

  useEffect(() => {
    if (playing && pathname !== "/") pause();
  }, [pathname, pause, playing]);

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
      const nextId = stepTarget(waitingAgents, currentId, event.key === "ArrowRight" ? 1 : -1);
      if (nextId) router.push(`/case/${nextId}`);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [currentId, presets, ready, router, waitingAgents]);

  const ghost = ghostId ? inspectable.find((agent) => agent.id === ghostId) : undefined;
  const inspectRow = ghost ? [...waitingAgents, ghost].sort((a, b) => a.name.localeCompare(b.name)) : waitingAgents;
  const countClass = (role: "inspect" | "done") => {
    if (move === "to-done") return role === "inspect" ? "handoff-first" : "handoff-second";
    if (move === "to-inspect") return role === "done" ? "handoff-first" : "handoff-second";
    if (move === "arrival" && role === "inspect") return "count-bump";
    return "";
  };

  return (
    <header className="flex shrink-0 items-center gap-6 border-b border-stone-200/80 px-5 py-3">
      <Link href="/" className="shrink-0 font-serif text-xl leading-none tracking-tight text-stone-900">
        Fraudster
      </Link>
      <div className="flex min-w-0 flex-1 items-start justify-end gap-6">
        <div className="min-w-0">
          <p className="text-xs text-stone-500">
            Inspect{ready ? <span key={`inspect-${tick}`} className={`inline-block origin-center tabular-nums ${countClass("inspect")}`}> ({formatCount(waitingAgents.length)})</span> : null}
          </p>
          <div data-intro-target="inspect" className="mt-2 flex min-h-7 items-center gap-2 overflow-x-auto">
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
                } ${agent.id === arrivedId ? (move === "arrival" ? "chip-arrive-fast" : "chip-arrive") : ""} ${
                  agent.id === currentId ? "ring-2 ring-stone-900 ring-offset-2 ring-offset-[#f6f3ee]" : ""
                }`}
              >
                <AgentAvatar name={agent.name} pattern={agent.pattern} size={28} />
                <span className="text-[11px] tabular-nums text-stone-700">{agent.name.replace("Agent ", "")}</span>
              </button>
            ))}
          </div>
        </div>
        <p data-intro-target="running" className="shrink-0 text-xs text-stone-500">
          Running{running !== null ? <span className="tabular-nums"> ({formatCount(running)})</span> : null}
        </p>
        <Link
          href="/done"
          data-intro-target="done"
          aria-current={pathname === "/done" ? "page" : undefined}
          className={`shrink-0 rounded-md text-xs text-stone-500 ${pathname === "/done" ? "ring-2 ring-stone-900 ring-offset-2 ring-offset-[#f6f3ee]" : ""}`}
        >
          Done{decided !== null ? <span key={`done-${tick}`} className={`inline-block origin-center tabular-nums ${countClass("done")}`}> ({formatCount(decided)})</span> : null}
        </Link>
        <button
          type="button"
          aria-label="Presets"
          aria-expanded={presets}
          onClick={() => setPresets(true)}
          className="shrink-0 self-center cursor-pointer"
        >
          <AgentAvatar name="Presets" size={28} />
        </button>
      </div>
      <PresetsDrawer open={presets} onClose={() => setPresets(false)} />
    </header>
  );
}
