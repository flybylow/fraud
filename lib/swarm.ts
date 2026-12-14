import type { Pattern } from "@/lib/cases";
import { realCases } from "@/lib/cases";
import { ARRIVE_AT } from "@/lib/fleet";
import { easeInOutSine, easeOutCubic, local } from "@/lib/intro-timeline";

const INSPECT = 40;
const RUNNING = 18;
const DONE = 250;
const DOTS = INSPECT + RUNNING + DONE;

export type InkBox = { x: number; y: number; w: number; h: number };
export type InkTargets = {
  inspect: { x: number; y: number } | null;
  running: { x: number; y: number } | null;
  done: { x: number; y: number } | null;
};

type Field = {
  lane: Uint8Array;
  homeX: Float32Array;
  homeY: Float32Array;
  burst: Float32Array;
  wait: Float32Array;
  gather: Float32Array;
  bend: Float32Array;
};

const marks = realCases.map((item, index) => ({
  pattern: item.pattern,
  arrive: ARRIVE_AT[index] ?? 1,
}));

function mulberry32(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildField(): Field {
  const random = mulberry32(20261214);
  const lane = new Uint8Array(DOTS);
  const homeX = new Float32Array(DOTS);
  const homeY = new Float32Array(DOTS);
  const burst = new Float32Array(DOTS);
  const wait = new Float32Array(DOTS);
  const gather = new Float32Array(DOTS);
  const bend = new Float32Array(DOTS);
  for (let i = 0; i < DOTS; i += 1) {
    const laneId = i < INSPECT ? 2 : i < INSPECT + RUNNING ? 0 : 1;
    lane[i] = laneId;
    homeX[i] = 0.06 + random() * 0.88;
    homeY[i] = 0.08 + random() * 0.84;
    burst[i] = 0.028 + random() * 0.028;
    wait[i] = 0.04 + random() * 0.12;
    gather[i] = 0.16 + random() * 0.58;
    bend[i] = (random() - 0.5) * 70;
  }
  return { lane, homeX, homeY, burst, wait, gather, bend };
}

function point(ax: number, ay: number, bx: number, by: number, cx: number, cy: number, t: number) {
  const u = 1 - t;
  return {
    x: u * u * ax + 2 * u * t * bx + t * t * cx,
    y: u * u * ay + 2 * u * t * by + t * t * cy,
  };
}

function drawMark(ctx: CanvasRenderingContext2D, pattern: Pattern, x: number, y: number, scale: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.arc(0, 0, 13, 0, Math.PI * 2);
  ctx.fillStyle = "#f6f3ee";
  ctx.fill();
  ctx.lineWidth = 1.25;
  ctx.strokeStyle = "#1c1917";
  ctx.stroke();
  ctx.beginPath();
  if (pattern === "FAN-OUT") {
    ctx.moveTo(-4, 0);
    ctx.bezierCurveTo(0, -2, 4, -7, 8, -8);
    ctx.moveTo(-3, 1);
    ctx.lineTo(8, 1);
    ctx.moveTo(-4, 0);
    ctx.bezierCurveTo(0, 2, 4, 7, 8, 8);
  } else if (pattern === "FAN-IN") {
    ctx.moveTo(-8, -6);
    ctx.quadraticCurveTo(-2, -2, 2, 0);
    ctx.moveTo(-8, 0);
    ctx.lineTo(2, 0);
    ctx.moveTo(-8, 6);
    ctx.quadraticCurveTo(-2, 2, 2, 0);
  } else if (pattern === "CYCLE") {
    ctx.arc(0, 1, 6, 0.4, Math.PI * 1.7);
  } else if (pattern === "SCATTER-GATHER") {
    ctx.moveTo(-7, 0);
    ctx.quadraticCurveTo(-2, -6, 1, -6);
    ctx.moveTo(-7, 0);
    ctx.quadraticCurveTo(-2, 6, 1, 6);
    ctx.moveTo(1, -6);
    ctx.quadraticCurveTo(4, 0, 8, 0);
    ctx.moveTo(1, 6);
    ctx.quadraticCurveTo(4, 0, 8, 0);
  } else if (pattern === "STACK") {
    ctx.moveTo(-7, -4);
    ctx.lineTo(7, -4);
    ctx.moveTo(-8, 0);
    ctx.lineTo(8, 0);
    ctx.moveTo(-9, 4);
    ctx.lineTo(9, 4);
  } else {
    ctx.moveTo(-8, -5);
    ctx.quadraticCurveTo(-4, 0, -1, 0);
    ctx.moveTo(-8, 5);
    ctx.quadraticCurveTo(-4, 0, -1, 0);
    ctx.moveTo(1, 0);
    ctx.lineTo(8, -6);
    ctx.moveTo(1, 0);
    ctx.lineTo(8, 0);
    ctx.moveTo(1, 0);
    ctx.lineTo(8, 6);
  }
  ctx.stroke();
  ctx.fillStyle = "#9a3412";
  ctx.beginPath();
  ctx.arc(pattern === "FAN-IN" ? 5 : 8, pattern === "CYCLE" ? -5 : 0, 1.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawSwarm(
  ctx: CanvasRenderingContext2D,
  field: Field,
  progress: number,
  origin: InkBox | null,
  targets: InkTargets,
  width: number,
  height: number,
) {
  const scene = progress > 0.9 ? 1 - local(progress, 0.9, 1) : 1;
  ctx.clearRect(0, 0, width, height);
  if (scene <= 0) return;
  const box = origin ?? { x: width / 2 - 78, y: height / 2 + 36, w: 156, h: 44 };
  const sx = box.x + box.w / 2;
  const sy = box.y + box.h / 2;
  const running = targets.running ?? { x: width - 210, y: 28 };
  const done = targets.done ?? { x: width - 110, y: 28 };
  const inspect = targets.inspect ?? { x: width * 0.55, y: 36 };

  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const ink = new Path2D();
  for (let i = 0; i < DOTS; i += 1) {
    const home = { x: field.homeX[i] * width, y: field.homeY[i] * height };
    const burstEnd = field.burst[i];
    const gatherStart = burstEnd + field.wait[i];
    const gatherEnd = gatherStart + field.gather[i];
    const end = field.lane[i] === 2 ? inspect : field.lane[i] === 0 ? running : done;
    const launch = { x: box.x + field.homeX[i] * box.w, y: box.y + field.homeY[i] * box.h };
    let here = launch;
    let fade = 1;
    if (progress < burstEnd) {
      const t = easeOutCubic(local(progress, 0, burstEnd));
      here = {
        x: launch.x + (home.x - launch.x) * t,
        y: launch.y + (home.y - launch.y) * t,
      };
    } else if (progress < gatherStart) {
      here = home;
    } else {
      const t = easeInOutSine(local(progress, gatherStart, gatherEnd));
      if (t <= 0) continue;
      fade = t > 0.9 ? 1 - (t - 0.9) / 0.1 : 1;
      if (fade <= 0) continue;
      const dx = end.x - home.x;
      const dy = end.y - home.y;
      const len = Math.hypot(dx, dy) || 1;
      const mx = (home.x + end.x) / 2 + (-dy / len) * field.bend[i];
      const my = (home.y + end.y) / 2 + (dx / len) * field.bend[i];
      here = point(home.x, home.y, mx, my, end.x, end.y, t);
    }
    const radius = (1.7 + (i % 4) * 0.35) * fade;
    ink.moveTo(here.x + radius, here.y);
    ink.arc(here.x, here.y, radius, 0, Math.PI * 2);
  }
  ctx.globalAlpha = scene * 0.92;
  ctx.fillStyle = "#1c1917";
  ctx.fill(ink);

  for (const mark of marks) {
    const flight0 = Math.max(0.08, mark.arrive - 0.05);
    if (progress < flight0 || progress > mark.arrive + 0.012) continue;
    const t = easeOutCubic(local(progress, flight0, mark.arrive));
    const mx = (sx + inspect.x) / 2 - 40;
    const my = (sy + inspect.y) / 2;
    const here = point(sx, sy, mx, my, inspect.x, inspect.y, t);
    const fade = t < 0.12 ? t / 0.12 : t > 0.84 ? (1 - t) / 0.16 : 1;
    ctx.globalAlpha = scene * fade;
    drawMark(ctx, mark.pattern, here.x, here.y, 0.85 + t * 0.15);
  }

  ctx.globalAlpha = 1;
}
