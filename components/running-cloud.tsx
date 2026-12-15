"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AgentAvatar } from "@/components/agent-avatar";
import { useSupervision } from "@/components/supervision";
import type { Pattern } from "@/lib/cases";
import { fleetSnapshot, formatCount } from "@/lib/fleet";

const COUNT = 280;
const CLEAR_RX = 0.2;
const CLEAR_RY = 0.2;
const FOCUS_MS = 3800;
const RING_X = 0.4;
const RING_Y = 0.38;
const CARD_PUSH = 36;

type Speck = {
  angle: number;
  radius: number;
  spin: number;
  wobble: number;
  size: number;
  alpha: number;
  accent: boolean;
  chip: boolean;
};

type Call = {
  name: string;
  pattern: Pattern;
  tag: string;
  speck: number;
};

function mulberry32(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildSpecks(): Speck[] {
  const random = mulberry32(20261215);
  const list: Speck[] = [];
  for (let i = 0; i < COUNT; i += 1) {
    const ring = 0.3 + random() * 0.64;
    list.push({
      angle: random() * Math.PI * 2,
      radius: ring,
      spin: (0.018 + random() * 0.04) * (random() < 0.5 ? -1 : 1),
      wobble: 0.004 + random() * 0.01,
      size: 1.9 + random() * 3.0,
      alpha: 0.18 + random() * 0.32,
      accent: random() < 0.1,
      chip: random() < 0.2,
    });
  }
  return list;
}

const SPECKS = buildSpecks();

const CALL_SEED: Omit<Call, "speck">[] = [
  { name: "Agent 1842", pattern: "CYCLE", tag: "Inspecting a cycle" },
  { name: "Agent 9031", pattern: "FAN-OUT", tag: "Tracing a fan-out" },
  { name: "Agent 4410", pattern: "FAN-IN", tag: "Checking a fan-in" },
  { name: "Agent 0772", pattern: "STACK", tag: "Reading a stack" },
  { name: "Agent 12088", pattern: "GATHER-SCATTER", tag: "Following gather-scatter" },
  { name: "Agent 5561", pattern: "SCATTER-GATHER", tag: "Matching scatter-gather" },
  { name: "Agent 0334", pattern: "CYCLE", tag: "Archiving a clear" },
  { name: "Agent 9912", pattern: "FAN-OUT", tag: "Preparing a report" },
  { name: "Agent 6180", pattern: "FAN-IN", tag: "Weighing a fan-in" },
  { name: "Agent 2455", pattern: "STACK", tag: "Comparing a stack" },
  { name: "Agent 8741", pattern: "CYCLE", tag: "Flagging a cycle" },
  { name: "Agent 1503", pattern: "SCATTER-GATHER", tag: "Closing a match" },
];

const CALLS: Call[] = (() => {
  const middle = SPECKS.map((speck, index) => ({ speck, index }))
    .filter(({ speck }) => speck.radius > 0.42 && speck.radius < 0.62)
    .sort((a, b) => a.speck.angle - b.speck.angle);
  return CALL_SEED.map((call, index) => ({
    ...call,
    speck: middle[Math.floor((index * middle.length) / CALL_SEED.length)]?.index ?? index,
  }));
})();

const motionStart = { t: 0 };

function speckPoint(speck: Speck, t: number, width: number, height: number, motionOff: boolean) {
  const cx = width / 2;
  const cy = height / 2;
  const angle = speck.angle + (motionOff ? 0 : t * speck.spin);
  const pulse = motionOff ? 0 : Math.sin(t * 0.45 + speck.angle * 3) * speck.wobble;
  const rx = (speck.radius + pulse) * width * RING_X;
  const ry = (speck.radius + pulse) * height * RING_Y;
  const x = cx + Math.cos(angle) * rx;
  const y = cy + Math.sin(angle) * ry;
  return { x, y, cx, cy };
}

function cardFromSpeck(speck: Speck, t: number, width: number, height: number, motionOff: boolean) {
  const point = speckPoint(speck, t, width, height, motionOff);
  const dx = point.x - point.cx;
  const dy = point.y - point.cy;
  const len = Math.hypot(dx, dy) || 1;
  return {
    x: point.x + (dx / len) * CARD_PUSH,
    y: point.y + (dy / len) * CARD_PUSH,
  };
}

function FocusCard({ call }: { call: Call }) {
  return (
    <div className="flex w-[7.5rem] flex-col items-center gap-1 text-center">
      <AgentAvatar name={call.name} pattern={call.pattern} size={22} />
      <p className="text-[11px] leading-snug text-stone-600">{call.tag}</p>
    </div>
  );
}

function AgentFocus({
  reduced,
  focus,
}: {
  reduced: boolean;
  focus: { index: number; row: boolean };
}) {
  const [places, setPlaces] = useState<{ left: number; top: number; call: Call }[]>([]);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current?.parentElement;
    if (!root) return;

    function place() {
      if (!root) return;
      const box = root.getBoundingClientRect();
      const t = reduced || !motionStart.t ? 0 : (performance.now() - motionStart.t) / 1000;
      const picks = focus.row
        ? [CALLS[focus.index], CALLS[(focus.index + 1) % CALLS.length], CALLS[(focus.index + 2) % CALLS.length]]
        : [CALLS[focus.index]];
      setPlaces(
        picks.map((call) => {
          const speck = SPECKS[call.speck];
          const point = cardFromSpeck(speck, t, box.width, box.height, reduced);
          const padX = 64;
          const padY = 52;
          return {
            call,
            left: Math.min(box.width - padX, Math.max(padX, point.x)),
            top: Math.min(box.height - padY, Math.max(padY, point.y)),
          };
        }),
      );
    }

    place();
    const timer = window.setInterval(place, reduced ? 1000 : 32);
    const observer = new ResizeObserver(place);
    observer.observe(root);
    return () => {
      window.clearInterval(timer);
      observer.disconnect();
    };
  }, [focus, reduced]);

  return (
    <div ref={rootRef} className="pointer-events-none absolute inset-0 z-10">
      {places.map((place) => (
        <div
          key={`${place.call.name}-${focus.index}-${focus.row}`}
          className="running-focus absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: place.left, top: place.top }}
        >
          <FocusCard call={place.call} />
        </div>
      ))}
    </div>
  );
}

export function RunningCloud() {
  const { ready, progress, acted, finished } = useSupervision();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const focusRef = useRef({ index: 0, row: false });
  const priorRunning = useRef<number | null>(null);
  const running = ready ? fleetSnapshot(progress, acted, finished).running : null;
  const [reduced, setReduced] = useState(false);
  const [focus, setFocus] = useState({ index: 0, row: false });
  const [minusTick, setMinusTick] = useState(0);
  const [minusBy, setMinusBy] = useState<number | null>(null);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    setFocus({ index: 0, row: false });
  }, []);

  useEffect(() => {
    if (running === null) {
      priorRunning.current = null;
      return;
    }
    const prior = priorRunning.current;
    priorRunning.current = running;
    if (prior === null || running >= prior) return;
    setMinusBy(prior - running);
    setMinusTick((value) => value + 1);
  }, [running]);

  useEffect(() => {
    if (!minusBy) return;
    const timer = window.setTimeout(() => setMinusBy(null), 1400);
    return () => window.clearTimeout(timer);
  }, [minusBy, minusTick]);

  useEffect(() => {
    if (reduced) return;
    const timer = window.setInterval(() => {
      setFocus((value) => {
        const next = {
          index: (value.index + 1) % CALLS.length,
          row: !value.row,
        };
        focusRef.current = next;
        return next;
      });
    }, FOCUS_MS);
    return () => window.clearInterval(timer);
  }, [reduced]);

  useEffect(() => {
    focusRef.current = { index: focus.index, row: focus.row };
  }, [focus]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const motionOff = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frameId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    motionStart.t = performance.now();

    function resize() {
      if (!canvas || !context) return;
      const box = canvas.parentElement?.getBoundingClientRect();
      if (!box) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = box.width;
      height = box.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (motionOff) draw(motionStart.t);
    }

    function draw(now: number) {
      if (!context) return;
      const t = (now - motionStart.t) / 1000;
      context.clearRect(0, 0, width, height);
      const cx = width / 2;
      const cy = height / 2;
      const active = focusRef.current.row
        ? [CALLS[focusRef.current.index], CALLS[(focusRef.current.index + 1) % CALLS.length], CALLS[(focusRef.current.index + 2) % CALLS.length]]
        : [CALLS[focusRef.current.index]];
      const activeSpecks = new Set(active.map((call) => call.speck));

      for (let index = 0; index < SPECKS.length; index += 1) {
        const speck = SPECKS[index];
        const point = speckPoint(speck, t, width, height, motionOff);
        const nx = (point.x - cx) / (width * CLEAR_RX);
        const ny = (point.y - cy) / (height * CLEAR_RY);
        if (nx * nx + ny * ny < 1) continue;

        if (speck.chip) {
          const r = speck.size + 1.6;
          context.beginPath();
          context.fillStyle = `rgba(246, 243, 238, ${0.55 + speck.alpha * 0.4})`;
          context.strokeStyle = speck.accent
            ? `rgba(249, 115, 22, ${0.45 + speck.alpha})`
            : `rgba(68, 64, 60, ${0.35 + speck.alpha})`;
          context.lineWidth = 1;
          context.arc(point.x, point.y, r, 0, Math.PI * 2);
          context.fill();
          context.stroke();
          context.beginPath();
          context.fillStyle = speck.accent
            ? `rgba(249, 115, 22, ${0.55 + speck.alpha * 0.3})`
            : `rgba(68, 64, 60, ${0.35 + speck.alpha * 0.4})`;
          context.arc(point.x, point.y, Math.max(1, r * 0.28), 0, Math.PI * 2);
          context.fill();
        } else {
          context.beginPath();
          context.fillStyle = speck.accent
            ? `rgba(249, 115, 22, ${speck.alpha + 0.12})`
            : `rgba(120, 113, 108, ${speck.alpha})`;
          context.arc(point.x, point.y, speck.size, 0, Math.PI * 2);
          context.fill();
        }

        if (activeSpecks.has(index)) {
          context.beginPath();
          context.strokeStyle = "rgba(249, 115, 22, 0.55)";
          context.lineWidth = 1.5;
          context.arc(point.x, point.y, Math.max(10, speck.size + 6), 0, Math.PI * 2);
          context.stroke();
        }
      }

      if (!motionOff) frameId = window.requestAnimationFrame(draw);
    }

    resize();
    if (!motionOff) frameId = window.requestAnimationFrame(draw);

    const observer = new ResizeObserver(resize);
    if (canvas.parentElement) observer.observe(canvas.parentElement);
    return () => {
      window.cancelAnimationFrame(frameId);
      observer.disconnect();
    };
  }, []);

  return (
    <div className="relative h-full min-h-0 overflow-hidden">
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0" aria-hidden />
      <AgentFocus reduced={reduced} focus={focus} />
      <div className="relative z-20 flex h-full items-center justify-center px-6">
        <div
          className="max-w-sm px-6 py-5 text-center"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(246,243,238,0.97) 0%, rgba(246,243,238,0.9) 48%, rgba(246,243,238,0.55) 72%, rgba(246,243,238,0) 100%)",
          }}
        >
          <h1 className="font-serif text-3xl leading-tight tracking-tight text-stone-900">
            Running agents:{" "}
            {running === null ? (
              "—"
            ) : (
              <span
                key={`running-count-${minusTick}`}
                className={`relative inline-block tabular-nums ${minusBy ? "count-bump" : ""}`}
              >
                {formatCount(running)}
                {minusBy ? (
                  <span key={`running-minus-${minusTick}`} aria-hidden className="count-delta count-delta-headline">
                    −{formatCount(minusBy)}
                  </span>
                ) : null}
              </span>
            )}
          </h1>
          <p className="mt-3 text-sm leading-5 text-stone-500">
            They keep working on their own. If an agent thinks the activity is fraudulent, the case shows up on the{" "}
            <Link
              href="/"
              className="pointer-events-auto text-stone-900 underline decoration-stone-300 underline-offset-2 hover:decoration-stone-500"
            >
              dashboard
            </Link>
            . Otherwise it is archived in{" "}
            <Link
              href="/done"
              className="pointer-events-auto text-stone-900 underline decoration-stone-300 underline-offset-2 hover:decoration-stone-500"
            >
              Done
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
