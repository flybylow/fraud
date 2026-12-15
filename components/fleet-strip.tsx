"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Logo } from "@/components/logo";
import { PresetsDrawer } from "@/components/presets-drawer";
import { ThemeToggle } from "@/components/theme";
import { fleetSnapshot, formatCount, inspectable } from "@/lib/fleet";
import { useSupervision } from "@/components/supervision";

function AdminMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" aria-hidden>
      <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="1.25" />
      <path
        d="M12 3.5v2.1M12 18.4v2.1M20.5 12h-2.1M5.6 12H3.5M17.9 6.1l-1.5 1.5M7.6 16.4l-1.5 1.5M17.9 17.9l-1.5-1.5M7.6 7.6 6.1 6.1"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
    </svg>
  );
}

function stepTarget(open: { id: string }[], currentId: string | null, direction: -1 | 1) {
  if (open.length === 0) return null;
  const index = open.findIndex((agent) => agent.id === currentId);
  const from = index === -1 ? (direction === 1 ? -1 : 0) : index;
  const next = open[(from + direction + open.length) % open.length];
  if (!next || next.id === currentId) return null;
  return next.id;
}

export function FleetStrip() {
  const { acted, ready, progress, playing, pause, finished, setDrifting } = useSupervision();
  const pathname = usePathname();
  const router = useRouter();
  const onRunning = pathname === "/running";
  const started = playing || progress > 0;
  const snapshot = started ? fleetSnapshot(progress, acted, finished) : { running: 0, done: 0, waiting: [] };
  const waitingAgents = ready ? snapshot.waiting : [];
  const running = ready ? snapshot.running : null;
  const decided = ready ? snapshot.done : null;
  const currentId = pathname.startsWith("/case/") ? decodeURIComponent(pathname.slice("/case/".length)) : null;
  const [presets, setPresets] = useState(false);
  const [move, setMove] = useState<"to-done" | "to-inspect" | "arrival" | "drift" | null>(null);
  const [tick, setTick] = useState(0);
  const [ghostId, setGhostId] = useState<string | null>(null);
  const [arrivedId, setArrivedId] = useState<string | null>(null);
  const previous = useRef<{ inspect: number; done: number; running: number; ids: string[] } | null>(null);
  const waitingKey = waitingAgents.map((agent) => agent.id).join(",");

  useEffect(() => {
    if (!ready || decided === null || running === null) return;
    const ids = waitingKey ? waitingKey.split(",") : [];
    const next = { inspect: ids.length, done: decided, running, ids };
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
    if (
      onRunning &&
      next.running < prior.running &&
      next.done > prior.done &&
      next.inspect === prior.inspect
    ) {
      setGhostId(null);
      setArrivedId(null);
      setMove("drift");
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
  }, [playing, ready, waitingKey, decided, running, onRunning]);

  useEffect(() => {
    if (playing && pathname !== "/") pause();
  }, [pathname, pause, playing]);

  useEffect(() => {
    setDrifting(onRunning && ready && progress >= 1);
    return () => setDrifting(false);
  }, [onRunning, ready, progress, setDrifting]);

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
  const inspectRow =
    ghost && !waitingAgents.some((agent) => agent.id === ghost.id)
      ? [...waitingAgents, ghost].sort((a, b) => a.name.localeCompare(b.name))
      : waitingAgents;
  const countClass = (role: "inspect" | "done") => {
    if (move === "arrival" && role === "inspect") return "count-bump";
    return "";
  };
  const deltaFor = (role: "inspect" | "running" | "done") => {
    if (move === "to-done") return role === "inspect" ? "−1" : role === "done" ? "+1" : null;
    if (move === "to-inspect") return role === "inspect" ? "+1" : role === "done" ? "−1" : null;
    if (move === "drift") return role === "running" ? "−1" : role === "done" ? "+1" : null;
    return null;
  };
  const deltaLater = (role: "inspect" | "running" | "done") =>
    (move === "to-done" && role === "done") ||
    (move === "to-inspect" && role === "inspect") ||
    (move === "drift" && role === "done");

  const onInspect = pathname === "/" || pathname.startsWith("/case/");

  return (
    <>
      <header className="desk-nav shrink-0 overflow-visible">
        <Link href="/" className="desk-brand" aria-label="Fraudster">
          <Logo size={18} title="" className="desk-brand-mark" tone="current" />
          <span className="desk-wordmark">Fraudster</span>
        </Link>
        <div className="desk-nav-tools">
          <div className="desk-inspect">
            <Link href="/" className={`desk-inspect-link ${onInspect ? "is-active" : ""}`}>
              Inspect
            </Link>
            <div
              data-intro-target="inspect"
              className="flex min-h-[26px] min-w-0 items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {inspectRow.map((agent) => (
                <button
                  key={agent.id}
                  type="button"
                  aria-label={`${agent.name}, needs inspection`}
                  aria-current={agent.id === currentId ? "true" : undefined}
                  onClick={() => router.push(`/case/${agent.id}`)}
                  onAnimationEnd={() => {
                    if (agent.id === ghostId) setGhostId(null);
                  }}
                  className={`desk-slot-btn ${agent.id === currentId ? "is-active" : ""} ${
                    agent.id === ghostId ? "chip-leave" : ""
                  } ${agent.id === arrivedId ? (move === "arrival" ? "chip-arrive-fast" : "chip-arrive") : ""}`}
                >
                  {agent.name.replace("Agent ", "")}
                </button>
              ))}
            </div>
          </div>
          <Link
            href="/running"
            data-intro-target="running"
            aria-current={pathname === "/running" ? "page" : undefined}
            className="desk-count-link"
          >
            <span>Running</span>
            {running !== null ? (
              <strong key={`running-${tick}`} className="relative inline-block min-w-[7ch] text-left">
                ({formatCount(running)})
                {onRunning && deltaFor("running") ? (
                  <span
                    key={`running-delta-${tick}`}
                    aria-hidden
                    className={`count-delta ${deltaLater("running") ? "count-delta-later" : ""}`}
                  >
                    {deltaFor("running")}
                  </span>
                ) : null}
              </strong>
            ) : null}
          </Link>
          <Link
            href="/done"
            data-intro-target="done"
            aria-current={pathname === "/done" ? "page" : undefined}
            className="desk-count-link"
          >
            <span>Done</span>
            {decided !== null ? (
              <strong key={`done-${tick}`} className={`relative inline-block min-w-[8ch] text-left ${countClass("done")}`}>
                ({formatCount(decided)})
                {deltaFor("done") ? (
                  <span
                    key={`done-delta-${tick}`}
                    aria-hidden
                    className={`count-delta ${deltaLater("done") ? "count-delta-later" : ""}`}
                  >
                    {deltaFor("done")}
                  </span>
                ) : null}
              </strong>
            ) : null}
          </Link>
        </div>
      </header>
      <div className="desk-fab-row">
        <ThemeToggle />
        <button type="button" aria-label="Presets" aria-expanded={presets} onClick={() => setPresets(true)} className="desk-fab">
          <AdminMark />
        </button>
      </div>
      <PresetsDrawer open={presets} onClose={() => setPresets(false)} />
    </>
  );
}
