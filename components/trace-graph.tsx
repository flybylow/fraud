"use client";

import { useEffect, useState } from "react";
import { money } from "@/lib/money";
import type { Hop, Pattern } from "@/lib/cases";
import {
  BaseEdge,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  EdgeLabelRenderer,
  getBezierPath,
  useReactFlow,
  type Edge,
  type EdgeProps,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { GraphZoom } from "@/components/graph-zoom";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function hopLabel(hop: Hop) {
  const [date, time] = hop.timestamp.split(" ");
  const [, month, day] = date.split("/");
  return `${money(hop.amount_paid, hop.payment_currency)}\n${MONTHS[Number(month) - 1]} ${Number(day)}, ${time}`;
}
const NODE_W = 220;
const NODE_H = 60;
const GAP = 20;

/** Tall fan columns: pack tighter as the stack grows so fitView can keep type readable. */
function stackStep(count: number, spread = false) {
  const n = Math.max(1, count);
  if (n >= 9) return NODE_H + (spread ? 10 : 8);
  if (n >= 6) return NODE_H + (spread ? 16 : 12);
  if (n >= 4) return NODE_H + (spread ? 28 : 16);
  return NODE_H + (spread ? 40 : GAP);
}

const EDGE_INK = "color-mix(in srgb, var(--br-ink) 35%, transparent)";
const EDGE_DIM = "var(--br-hairline)";
const EDGE_HOT = "var(--br-accent)";

type PartyData = {
  bank: string;
  entity: string;
  amount?: string;
  seen: boolean;
  marked: boolean;
  subject?: boolean;
  full?: boolean;
};

function PartyNode({ data }: NodeProps<Node<PartyData>>) {
  return (
    <div
      title={data.full ? `${data.bank}. ${data.entity}` : data.entity}
      style={{ width: NODE_W, height: NODE_H }}
      className={`desk-party-node group ${data.seen ? "" : "is-dim"} ${data.subject ? "is-subject" : ""}`}
    >
      <Handle id="in-top" type="target" position={Position.Top} className="opacity-0" />
      <Handle id="out-top" type="source" position={Position.Top} className="opacity-0" />
      <Handle id="in" type="target" position={Position.Left} className="opacity-0" />
      <Handle id="out-left" type="source" position={Position.Left} className="opacity-0" />
      {data.subject ? <span className="desk-subject-pill">Subject</span> : null}
      <div className="desk-party-title truncate">{data.bank}</div>
      <div className={`desk-party-sub truncate ${data.full ? "" : "opacity-0 group-hover:opacity-100"}`}>{data.entity}</div>
      {!data.full && data.amount ? <div className="desk-party-sub truncate" style={{ color: "var(--br-accent)" }}>{data.amount}</div> : null}
      <Handle id="out" type="source" position={Position.Right} className="opacity-0" />
      <Handle id="in-right" type="target" position={Position.Right} className="opacity-0" />
      <Handle id="in-bottom" type="target" position={Position.Bottom} className="opacity-0" />
      <Handle id="out-bottom" type="source" position={Position.Bottom} className="opacity-0" />
    </div>
  );
}

const nodeTypes = { party: PartyNode, pad: function PadNode() { return null; } };

function returnPath(sx: number, sy: number, tx: number, ty: number, above: boolean, lane: number) {
  const lift = 28 + lane * 18;
  const radius = 12;
  const rail = above ? Math.min(sy, ty) - lift : Math.max(sy, ty) + lift;
  const signX = tx < sx ? -1 : 1;
  const leave = above ? -1 : 1;
  return [
    `M ${sx} ${sy}`,
    `L ${sx} ${rail - leave * radius}`,
    `Q ${sx} ${rail} ${sx + signX * radius} ${rail}`,
    `L ${tx - signX * radius} ${rail}`,
    `Q ${tx} ${rail} ${tx} ${rail - leave * radius}`,
    `L ${tx} ${ty}`,
  ].join(" ");
}

function EdgeCaption({
  x,
  y,
  text,
}: {
  x: number;
  y: number;
  text: string;
  span?: number;
  nx?: number;
  ny?: number;
}) {
  const [amount, when] = text.split("\n");
  // Same flow space as node type — never counter-zoom (that made chips larger than cards when fitView zoomed out).
  return (
    <EdgeLabelRenderer>
      <div
        style={{
          transform: `translate(${x}px, ${y}px) translate(-50%, -50%)`,
          fontSize: 10,
          padding: "2px 5px",
          zIndex: 10,
        }}
        className="desk-edge-chip nodrag nopan pointer-events-none absolute"
      >
        <div style={{ fontSize: "inherit", fontWeight: 500, lineHeight: 1.15 }}>{amount}</div>
        {when ? <div className="when" style={{ fontSize: 9, lineHeight: 1.15 }}>{when}</div> : null}
      </div>
    </EdgeLabelRenderer>
  );
}

function PaymentEdge({ id, sourceX, sourceY, targetX, targetY, style, markerEnd, label }: EdgeProps) {
  const [path, labelX, labelY] = getBezierPath({ sourceX, sourceY, targetX, targetY });
  const span = Math.hypot(targetX - sourceX, targetY - sourceY);
  return (
    <>
      <BaseEdge id={id} path={path} style={style} markerEnd={markerEnd} />
      {label ? <EdgeCaption x={labelX} y={labelY} text={String(label)} span={span} /> : null}
    </>
  );
}

function ReturnEdge({ id, sourceX, sourceY, targetX, targetY, style, markerEnd, data, label }: EdgeProps<Edge<{ above: boolean; lane: number }>>) {
  const path = returnPath(sourceX, sourceY, targetX, targetY, Boolean(data?.above), data?.lane ?? 0);
  const above = Boolean(data?.above);
  const lane = data?.lane ?? 0;
  const lift = 28 + lane * 18;
  const rail = above ? Math.min(sourceY, targetY) - lift : Math.max(sourceY, targetY) + lift;
  return (
    <>
      <BaseEdge id={id} path={path} style={style} markerEnd={markerEnd} />
      {label ? (
        <EdgeCaption
          x={(sourceX + targetX) / 2}
          y={rail}
          text={String(label)}
          span={Math.hypot(targetX - sourceX, targetY - sourceY)}
        />
      ) : null}
    </>
  );
}

const edgeTypes = { payment: PaymentEdge, return: ReturnEdge, ring: RingEdge };

type Side = "left" | "right" | "top" | "bottom";

function sideFacing(node: { x: number; y: number }, other: { x: number; y: number }, cx: number, cy: number): Side {
  const ncx = node.x + NODE_W / 2;
  const ncy = node.y + NODE_H / 2;
  const ocx = other.x + NODE_W / 2;
  const ocy = other.y + NODE_H / 2;
  const mx = (ncx + ocx) / 2;
  const my = (ncy + ocy) / 2;
  const dx = ocx - ncx + (mx - cx) * 0.9;
  const dy = ocy - ncy + (my - cy) * 0.9;
  if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? "right" : "left";
  return dy > 0 ? "bottom" : "top";
}

function sourceHandle(side: Side) {
  if (side === "left") return "out-left";
  if (side === "top") return "out-top";
  if (side === "bottom") return "out-bottom";
  return "out";
}

function targetHandle(side: Side) {
  if (side === "right") return "in-right";
  if (side === "top") return "in-top";
  if (side === "bottom") return "in-bottom";
  return "in";
}

function RingEdge({ id, sourceX, sourceY, targetX, targetY, style, markerEnd, data, label }: EdgeProps<Edge<{ cx: number; cy: number }>>) {
  const cx = data?.cx ?? (sourceX + targetX) / 2;
  const cy = data?.cy ?? (sourceY + targetY) / 2;
  const mx = (sourceX + targetX) / 2;
  const my = (sourceY + targetY) / 2;
  const ox = mx - cx;
  const oy = my - cy;
  const len = Math.hypot(ox, oy) || 1;
  const bow = 48;
  const path = `M ${sourceX} ${sourceY} Q ${mx + (ox / len) * bow} ${my + (oy / len) * bow} ${targetX} ${targetY}`;
  const span = Math.hypot(targetX - sourceX, targetY - sourceY);
  return (
    <>
      <BaseEdge id={id} path={path} style={style} markerEnd={markerEnd} />
      {label ? (
        <EdgeCaption
          x={mx + (ox / len) * bow * 0.5}
          y={my + (oy / len) * bow * 0.5}
          text={String(label)}
          span={span}
          nx={ox / len}
          ny={oy / len}
        />
      ) : null}
    </>
  );
}

function KeepFitted({
  container,
  revision,
}: {
  container: HTMLDivElement | null;
  revision: number;
}) {
  const { fitView } = useReactFlow();

  useEffect(() => {
    if (!container) return;
    const run = () => {
      void fitView({ padding: 0.14, duration: 0 });
    };
    const frame = requestAnimationFrame(run);
    const later = window.setTimeout(run, 60);
    const observer = new ResizeObserver(run);
    observer.observe(container);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(later);
      observer.disconnect();
    };
  }, [container, fitView, revision]);

  return null;
}

function boxesClear(a: { x: number; y: number }, b: { x: number; y: number }) {
  return Math.abs(a.x - b.x) >= NODE_W + GAP || Math.abs(a.y - b.y) >= NODE_H + GAP;
}

function placeGather(hops: Hop[]) {
  const incoming = new Map<string, number>();
  const outgoing = new Map<string, number>();
  for (const hop of hops) {
    if (hop.from.account === hop.to.account) continue;
    outgoing.set(hop.from.account, (outgoing.get(hop.from.account) ?? 0) + 1);
    incoming.set(hop.to.account, (incoming.get(hop.to.account) ?? 0) + 1);
  }
  const hub = [...incoming.keys()].find((account) => (outgoing.get(account) ?? 0) > 0);
  const others: string[] = [];
  for (const hop of hops) {
    for (const account of [hop.from.account, hop.to.account]) {
      if (account !== hub && !others.includes(account)) others.push(account);
    }
  }
  const place = new Map<string, { x: number; y: number }>();
  const step = stackStep(others.length);
  others.forEach((account, index) => place.set(account, { x: 0, y: index * step }));
  if (hub) place.set(hub, { x: NODE_W + 200, y: (Math.max(0, others.length - 1) * step) / 2 });
  return place;
}

function flowDegrees(hops: Hop[]) {
  const incoming = new Map<string, number>();
  const outgoing = new Map<string, number>();
  for (const hop of hops) {
    incoming.set(hop.from.account, incoming.get(hop.from.account) ?? 0);
    incoming.set(hop.to.account, incoming.get(hop.to.account) ?? 0);
    outgoing.set(hop.from.account, outgoing.get(hop.from.account) ?? 0);
    outgoing.set(hop.to.account, outgoing.get(hop.to.account) ?? 0);
  }
  for (const hop of hops) {
    if (hop.from.account === hop.to.account) continue;
    outgoing.set(hop.from.account, (outgoing.get(hop.from.account) ?? 0) + 1);
    incoming.set(hop.to.account, (incoming.get(hop.to.account) ?? 0) + 1);
  }
  return { incoming, outgoing };
}

function placeScatter(hops: Hop[]) {
  const { incoming, outgoing } = flowDegrees(hops);
  const source = [...outgoing.keys()].find((account) => (incoming.get(account) ?? 0) === 0 && (outgoing.get(account) ?? 0) > 0);
  const sink = [...incoming.keys()].find((account) => (outgoing.get(account) ?? 0) === 0 && (incoming.get(account) ?? 0) > 0);
  const middles: string[] = [];
  for (const hop of hops) {
    for (const account of [hop.to.account, hop.from.account]) {
      if (account !== source && account !== sink && !middles.includes(account)) middles.push(account);
    }
  }
  const place = new Map<string, { x: number; y: number }>();
  const step = stackStep(middles.length);
  const span = Math.max(0, middles.length - 1) * step;
  if (source) place.set(source, { x: 0, y: span / 2 });
  middles.forEach((account, index) => place.set(account, { x: NODE_W + 160, y: index * step }));
  if (sink) place.set(sink, { x: (NODE_W + 160) * 2, y: span / 2 });
  return place;
}

function placeStack(hops: Hop[]) {
  const accounts = new Set<string>();
  for (const hop of hops) {
    accounts.add(hop.from.account);
    accounts.add(hop.to.account);
  }
  const neighbors = new Map<string, Set<string>>();
  for (const account of accounts) neighbors.set(account, new Set());
  for (const hop of hops) {
    if (hop.from.account === hop.to.account) continue;
    neighbors.get(hop.from.account)?.add(hop.to.account);
    neighbors.get(hop.to.account)?.add(hop.from.account);
  }
  const seen = new Set<string>();
  const chains: string[][] = [];
  for (const account of accounts) {
    if (seen.has(account)) continue;
    const members: string[] = [];
    const queue = [account];
    seen.add(account);
    while (queue.length > 0) {
      const current = queue.pop();
      if (!current) break;
      members.push(current);
      for (const next of neighbors.get(current) ?? []) {
        if (seen.has(next)) continue;
        seen.add(next);
        queue.push(next);
      }
    }
    const memberSet = new Set(members);
    const outgoing = new Map<string, string[]>();
    const incoming = new Map(members.map((id) => [id, 0]));
    for (const hop of hops) {
      if (!memberSet.has(hop.from.account) || hop.from.account === hop.to.account) continue;
      const nexts = outgoing.get(hop.from.account) ?? [];
      if (!nexts.includes(hop.to.account)) nexts.push(hop.to.account);
      outgoing.set(hop.from.account, nexts);
      incoming.set(hop.to.account, (incoming.get(hop.to.account) ?? 0) + 1);
    }
    let current = members.find((id) => (incoming.get(id) ?? 0) === 0) ?? members[0];
    const order = [current];
    while (order.length < members.length) {
      const next = (outgoing.get(current) ?? []).find((id) => !order.includes(id));
      if (!next) break;
      order.push(next);
      current = next;
    }
    for (const id of members) if (!order.includes(id)) order.push(id);
    chains.push(order);
  }
  chains.sort((a, b) => {
    const time = (order: string[]) => hops.find((hop) => order.includes(hop.from.account) || order.includes(hop.to.account))?.timestamp ?? "";
    return time(a) < time(b) ? -1 : 1;
  });
  const place = new Map<string, { x: number; y: number }>();
  const step = stackStep(chains.length);
  chains.forEach((order, row) => {
    order.forEach((account, column) => {
      place.set(account, { x: column * (NODE_W + 160), y: row * step });
    });
  });
  return place;
}

function positions(pattern: Pattern, hops: Hop[], spread = false) {
  // Keep horizontal reach tight so fitView stays readable in Minimal and in the Full split pane.
  const reach = spread ? 180 : 152;
  const place = new Map<string, { x: number; y: number }>();
  if (pattern === "CYCLE") {
    const order = hops.map((hop) => hop.from);
    const count = order.length;
    let scale = spread ? 1.35 : 1;
    let points = order.map(() => ({ x: 0, y: 0 }));
    for (let attempt = 0; attempt < 18; attempt += 1) {
      const rx = (NODE_W + GAP) * scale;
      const ry = (NODE_H + GAP) * 1.25 * scale;
      points = order.map((_, index) => {
        const angle = -Math.PI / 2 + (index / count) * Math.PI * 2;
        return { x: Math.cos(angle) * rx, y: Math.sin(angle) * ry };
      });
      if (points.every((point, index) => boxesClear(point, points[(index + 1) % count]))) break;
      scale *= 1.12;
    }
    order.forEach((party, index) => place.set(party.account, points[index]));
    return place;
  }

  if (pattern === "FAN-IN") {
    const target = hops[0].to;
    const step = stackStep(hops.length, spread);
    place.set(target.account, { x: NODE_W + reach, y: ((hops.length - 1) * step) / 2 });
    hops.forEach((hop, index) => {
      place.set(hop.from.account, { x: 0, y: index * step });
    });
    return place;
  }

  if (pattern === "GATHER-SCATTER") return placeGather(hops);
  if (pattern === "SCATTER-GATHER") return placeScatter(hops);
  if (pattern === "STACK") return placeStack(hops);

  // FAN-OUT and other one-to-many stacks
  const origin = hops[0].from;
  const step = stackStep(hops.length, spread);
  place.set(origin.account, { x: 0, y: ((hops.length - 1) * step) / 2 });
  hops.forEach((hop, index) => {
    place.set(hop.to.account, { x: NODE_W + reach, y: index * step });
  });
  return place;
}

export function TraceGraph({
  pattern,
  hops,
  shown,
  className,
  emphasizeLatest = true,
  highlight = false,
  full = false,
  subject,
}: {
  pattern: Pattern;
  hops: Hop[];
  shown: number;
  className?: string;
  emphasizeLatest?: boolean;
  highlight?: boolean;
  full?: boolean;
  subject?: string;
}) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const place = positions(pattern, hops, full);
  const parties = new Map<string, Hop["from"]>();
  for (const hop of hops) {
    parties.set(hop.from.account, hop.from);
    parties.set(hop.to.account, hop.to);
  }

  const seen = new Set<string>();
  const arrived = new Map<string, string>();
  hops.slice(0, shown).forEach((hop) => {
    seen.add(hop.from.account);
    seen.add(hop.to.account);
    const paid = money(hop.amount_paid, hop.payment_currency);
    arrived.set(pattern === "FAN-IN" ? hop.from.account : hop.to.account, paid);
  });

  const nodes: Node<PartyData>[] = [...parties.entries()].map(([account, party]) => ({
    id: account,
    type: "party",
    position: place.get(account) ?? { x: 0, y: 0 },
    data: {
      bank: party.bank_name,
      entity: party.entity_name,
      amount: full ? undefined : arrived.get(account),
      seen: seen.has(account),
      marked: highlight && seen.has(account),
      subject: subject === account,
      full,
    },
    draggable: false,
    connectable: false,
    width: NODE_W,
    height: NODE_H,
  }));

  if (pattern === "GATHER-SCATTER" && place.size > 0) {
    const points = [...place.values()];
    const minY = Math.min(...points.map((point) => point.y));
    const maxY = Math.max(...points.map((point) => point.y));
    const minX = Math.min(...points.map((point) => point.x));
    const pad = { bank: "", entity: "", seen: false, marked: false };
    nodes.push(
      {
        id: "pad-top",
        type: "pad",
        position: { x: minX, y: minY - 56 },
        data: pad,
        width: 1,
        height: 1,
        draggable: false,
        selectable: false,
        connectable: false,
      },
      {
        id: "pad-bottom",
        type: "pad",
        position: { x: minX, y: maxY + NODE_H + 56 },
        data: pad,
        width: 1,
        height: 1,
        draggable: false,
        selectable: false,
        connectable: false,
      },
    );
  }

  if (full && place.size > 0) {
    const points = [...place.values()];
    const minX = Math.min(...points.map((point) => point.x));
    const maxX = Math.max(...points.map((point) => point.x));
    const minY = Math.min(...points.map((point) => point.y));
    const maxY = Math.max(...points.map((point) => point.y));
    const margin = 28;
    const pad = { bank: "", entity: "", seen: false, marked: false };
    nodes.push(
      {
        id: "pad-label-nw",
        type: "pad",
        position: { x: minX - margin, y: minY - margin },
        data: pad,
        width: 1,
        height: 1,
        draggable: false,
        selectable: false,
        connectable: false,
      },
      {
        id: "pad-label-se",
        type: "pad",
        position: { x: maxX + NODE_W + margin, y: maxY + NODE_H + margin },
        data: pad,
        width: 1,
        height: 1,
        draggable: false,
        selectable: false,
        connectable: false,
      },
    );
  }

  let topLane = 0;
  let bottomLane = 0;
  const cyclePoints = pattern === "CYCLE" ? [...place.values()] : [];
  const cycleCenter = cyclePoints.length
    ? {
        cx: cyclePoints.reduce((sum, point) => sum + point.x, 0) / cyclePoints.length + NODE_W / 2,
        cy: cyclePoints.reduce((sum, point) => sum + point.y, 0) / cyclePoints.length + NODE_H / 2,
      }
    : null;
  const edges: Edge[] = hops.map((hop, index) => {
    const visible = index < shown;
    const latest = emphasizeLatest && !highlight && index === shown - 1;
    const marked = highlight && visible;
    const from = place.get(hop.from.account);
    const to = place.get(hop.to.account);
    const ring = Boolean(cycleCenter && from && to);
    const back = !ring && pattern === "GATHER-SCATTER" && Boolean(from && to && to.x < from.x);
    const above = Boolean(from && to && to.y <= from.y);
    const lane = back ? (above ? topLane++ : bottomLane++) : 0;
    const exit = cycleCenter && from && to ? sideFacing(from, to, cycleCenter.cx, cycleCenter.cy) : null;
    const entry = cycleCenter && from && to ? sideFacing(to, from, cycleCenter.cx, cycleCenter.cy) : null;
    const stroke = marked || latest ? EDGE_HOT : visible ? EDGE_INK : EDGE_DIM;
    return {
      id: `${hop.from.account}-${hop.to.account}-${index}`,
      source: hop.from.account,
      target: hop.to.account,
      sourceHandle: exit ? sourceHandle(exit) : back ? (above ? "out-top" : "out-bottom") : "out",
      targetHandle: entry ? targetHandle(entry) : back ? (above ? "in-top" : "in-bottom") : "in",
      type: ring ? "ring" : back ? "return" : full ? "payment" : "default",
      label: full ? hopLabel(hop) : undefined,
      data: ring && cycleCenter ? cycleCenter : back ? { above, lane } : undefined,
      markerEnd: { type: MarkerType.ArrowClosed, color: stroke, width: 14, height: 14 },
      animated: latest,
      style: {
        stroke,
        strokeWidth: marked || latest ? 2 : 1,
      },
      zIndex: 1,
    };
  });

  return (
    <div
      ref={setContainer}
      className={`desk-graph-shell ${className ?? "h-[72vh] min-h-[560px]"}`}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        fitViewOptions={{ padding: 0.14 }}
        minZoom={0.2}
        maxZoom={1.25}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
        panOnDrag
        zoomOnScroll
        proOptions={{ hideAttribution: true }}
        style={{ background: "transparent" }}
      >
        <KeepFitted container={container} revision={shown} />
        <GraphZoom />
      </ReactFlow>
    </div>
  );
}
