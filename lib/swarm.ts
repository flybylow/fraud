import type { Pattern } from "@/lib/cases";
import { realCases } from "@/lib/cases";
import { ARRIVE_AT } from "@/lib/fleet";
import { easeInOutSine, easeOutCubic, local } from "@/lib/intro-timeline";

const INSPECT = 40;
const RUNNING = 18;
const DONE = 250;
const DOTS = INSPECT + RUNNING + DONE;
/** Big Running-style ellipse — dense cloud, not a full-screen scatter. */
const CLOUD_RX = 0.44;
const CLOUD_RY = 0.42;
const CLOUD_CX = 0.5;
const CLOUD_CY = 0.52;

export type InkBox = { x: number; y: number; w: number; h: number };
export type InkTargets = {
  inspect: { x: number; y: number } | null;
  running: { x: number; y: number } | null;
  done: { x: number; y: number } | null;
};

type Field = {
  lane: Uint8Array;
  seedX: Float32Array;
  seedY: Float32Array;
  angle: Float32Array;
  radius: Float32Array;
  burst: Float32Array;
  wait: Float32Array;
  gather: Float32Array;
  bend: Float32Array;
  size: Float32Array;
  alpha: Float32Array;
  spin: Float32Array;
  wobble: Float32Array;
  accent: Uint8Array;
  chip: Uint8Array;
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
  const seedX = new Float32Array(DOTS);
  const seedY = new Float32Array(DOTS);
  const angle = new Float32Array(DOTS);
  const radius = new Float32Array(DOTS);
  const burst = new Float32Array(DOTS);
  const wait = new Float32Array(DOTS);
  const gather = new Float32Array(DOTS);
  const bend = new Float32Array(DOTS);
  const size = new Float32Array(DOTS);
  const alpha = new Float32Array(DOTS);
  const spin = new Float32Array(DOTS);
  const wobble = new Float32Array(DOTS);
  const accent = new Uint8Array(DOTS);
  const chip = new Uint8Array(DOTS);
  for (let i = 0; i < DOTS; i += 1) {
    const laneId = i < INSPECT ? 2 : i < INSPECT + RUNNING ? 0 : 1;
    lane[i] = laneId;
    seedX[i] = random();
    seedY[i] = random();
    angle[i] = random() * Math.PI * 2;
    radius[i] = 0.28 + random() * 0.72;
    burst[i] = 0.028 + random() * 0.028;
    wait[i] = 0.04 + random() * 0.12;
    gather[i] = 0.16 + random() * 0.58;
    bend[i] = (random() - 0.5) * 70;
    size[i] = 1.9 + random() * 3.0;
    alpha[i] = 0.2 + random() * 0.34;
    spin[i] = (0.35 + random() * 0.75) * (random() < 0.5 ? -1 : 1);
    wobble[i] = 0.004 + random() * 0.01;
    accent[i] = random() < 0.1 ? 1 : 0;
    chip[i] = random() < 0.2 ? 1 : 0;
  }
  return { lane, seedX, seedY, angle, radius, burst, wait, gather, bend, size, alpha, spin, wobble, accent, chip };
}

function cloudPoint(
  angle: number,
  radius: number,
  width: number,
  height: number,
  progress = 0,
  spin = 0,
  wobble = 0,
) {
  const cx = width * CLOUD_CX;
  const cy = height * CLOUD_CY;
  const a = angle + progress * spin;
  const pulse = Math.sin(progress * Math.PI * 0.9 + angle * 3) * wobble;
  const r = radius + pulse;
  return {
    x: cx + Math.cos(a) * r * width * CLOUD_RX,
    y: cy + Math.sin(a) * r * height * CLOUD_RY,
  };
}

function drawSpeck(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  alpha: number,
  accent: boolean,
  chip: boolean,
) {
  if (alpha <= 0.01) return;
  if (chip) {
    const r = size + 1.6;
    ctx.beginPath();
    ctx.fillStyle = `rgba(246, 243, 238, ${0.55 + alpha * 0.4})`;
    ctx.strokeStyle = accent
      ? `rgba(249, 115, 22, ${0.45 + alpha})`
      : `rgba(68, 64, 60, ${0.35 + alpha})`;
    ctx.lineWidth = 1;
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.fillStyle = accent
      ? `rgba(249, 115, 22, ${0.55 + alpha * 0.3})`
      : `rgba(68, 64, 60, ${0.35 + alpha * 0.4})`;
    ctx.arc(x, y, Math.max(1, r * 0.28), 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  ctx.beginPath();
  ctx.fillStyle = accent
    ? `rgba(249, 115, 22, ${alpha + 0.12})`
    : `rgba(120, 113, 108, ${alpha})`;
  ctx.arc(x, y, size, 0, Math.PI * 2);
  ctx.fill();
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
    ctx.arc(0, 0, 2, 0, Math.PI * 2);
    ctx.moveTo(2, -1.6);
    ctx.lineTo(5.8, -5.2);
    ctx.moveTo(2.2, 0);
    ctx.lineTo(7, 0);
    ctx.moveTo(2, 1.6);
    ctx.lineTo(5.8, 5.2);
    ctx.moveTo(-2, 1.6);
    ctx.lineTo(-5.8, 5.2);
    ctx.moveTo(-2.2, 0);
    ctx.lineTo(-7, 0);
    ctx.moveTo(-2, -1.6);
    ctx.lineTo(-5.8, -5.2);
  } else if (pattern === "FAN-IN") {
    ctx.moveTo(-8, -6);
    ctx.quadraticCurveTo(-2, -2, 1, 0);
    ctx.moveTo(-8, 0);
    ctx.lineTo(1, 0);
    ctx.moveTo(-8, 6);
    ctx.quadraticCurveTo(-2, 2, 1, 0);
  } else if (pattern === "CYCLE") {
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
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
  if (pattern === "CYCLE") {
    ctx.fillStyle = "#1c1917";
    ctx.beginPath();
    ctx.moveTo(7.2, -0.6);
    ctx.lineTo(4.6, -4);
    ctx.lineTo(9.8, -4);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = "#9a3412";
  ctx.beginPath();
  ctx.arc(pattern === "FAN-IN" ? 5 : pattern === "CYCLE" ? 0 : 8, pattern === "CYCLE" ? -7 : 0, 1.3, 0, Math.PI * 2);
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
  for (let i = 0; i < DOTS; i += 1) {
    const burstEnd = field.burst[i];
    const gatherStart = burstEnd + field.wait[i];
    const gatherEnd = gatherStart + field.gather[i];
    const end = field.lane[i] === 2 ? inspect : field.lane[i] === 0 ? running : done;
    const launch = {
      x: box.x + field.seedX[i] * box.w,
      y: box.y + field.seedY[i] * box.h,
    };
    const home = cloudPoint(
      field.angle[i],
      field.radius[i],
      width,
      height,
      Math.min(progress, gatherStart),
      field.spin[i],
      field.wobble[i],
    );
    let here = launch;
    let fade = 1;
    if (progress < burstEnd) {
      const settled = cloudPoint(field.angle[i], field.radius[i], width, height, burstEnd, field.spin[i], field.wobble[i]);
      const t = easeOutCubic(local(progress, 0, burstEnd));
      here = {
        x: launch.x + (settled.x - launch.x) * t,
        y: launch.y + (settled.y - launch.y) * t,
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
    drawSpeck(
      ctx,
      here.x,
      here.y,
      field.size[i] * (0.85 + fade * 0.15),
      field.alpha[i] * fade * scene,
      field.accent[i] === 1,
      field.chip[i] === 1,
    );
  }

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
