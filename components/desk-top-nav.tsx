"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { DeskBrand } from "@/components/desk-brand";
import { PatternIcon } from "@/components/pattern-token";
import { PresetsDrawer } from "@/components/presets-drawer";
import { ThemeToggle } from "@/components/theme";
import { fleetSnapshot, formatCount, inspectable } from "@/lib/fleet";
import { useSupervision } from "@/components/supervision";

function AdminMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" aria-hidden>
      <path
        d="M14.6 5.4a3.2 3.2 0 0 1 4 4 3.2 3.2 0 0 1 0 4l-1.1 1.1-4-4 1.1-1.1Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path
        d="m13.1 6.9-7.4 7.4a1.6 1.6 0 0 0-.4.8l-.4 2.2 2.2-.4c.3-.05.57-.2.8-.4l7.4-7.4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path d="m8.2 15.8 2 2" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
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

/**
 * Single top navigation for every live desk page (home, case, running, done).
 * Mounted once from DeskShell — pages must not draw their own bar.
 */
export function DeskTopNav() {
  const { acted, ready, progress, playing, pause, finished, setDrifting, cueId, cue } = useSupervision();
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
      <div className="desk-nav-bar">
      <header className="desk-nav">
        <DeskBrand />
        <div className="desk-nav-tools">
          <div className="desk-inspect">
            <Link href="/" className={`desk-inspect-link ${onInspect ? "is-active" : ""}`}>
              Inspect
            </Link>
            <div
              data-intro-target="inspect"
              className="desk-slot-row"
            >
              {inspectRow.map((agent) => (
                <button
                  key={agent.id}
                  type="button"
                  aria-label={`${agent.name}, ${agent.pattern.toLowerCase().replace("-", " ")}, review`}
                  aria-current={agent.id === currentId ? "true" : undefined}
                  onClick={() => {
                    if (cueId === agent.id) cue(null);
                    router.push(`/case/${agent.id}`);
                  }}
                  onAnimationEnd={() => {
                    if (agent.id === ghostId) setGhostId(null);
                  }}
                  className={`desk-slot-btn ${agent.id === currentId ? "is-active" : ""} ${
                    agent.id === ghostId ? "chip-leave" : ""
                  } ${agent.id === arrivedId ? (move === "arrival" ? "chip-arrive-fast" : "chip-arrive") : ""} ${
                    cueId === agent.id ? "step-cue" : ""
                  }`}
                >
                  <PatternIcon pattern={agent.pattern} />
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
          <ThemeToggle className="desk-theme-nav" />
        </div>
      </header>
      </div>
      <button
        type="button"
        aria-label="Presets"
        aria-expanded={presets}
        onClick={() => setPresets(true)}
        className="desk-admin"
      >
        <AdminMark />
      </button>
      <PresetsDrawer open={presets} onClose={() => setPresets(false)} />
    </>
  );
}
