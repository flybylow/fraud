"use client";

import { useEffect, useState } from "react";
import { money } from "@/lib/money";
import type { Hop } from "@/lib/cases";
import {
  Background,
  Handle,
  Position,
  ReactFlow,
  useReactFlow,
  type Edge,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

const NODE_W = 248;
const NODE_H = 72;
const GAP = 40;

type PartyData = { bank: string; entity: string; amount?: string; seen: boolean; marked: boolean };

function PartyNode({ data }: NodeProps<Node<PartyData>>) {
  return (
    <div
      title={data.entity}
      style={{ width: NODE_W, height: NODE_H }}
      className={`group flex flex-col justify-center rounded-md border px-3 shadow-sm ${
        data.marked
          ? "border-[#9a3412] bg-white text-stone-900"
          : data.seen
            ? "border-stone-800 bg-white text-stone-900"
            : "border-stone-300 bg-stone-100 text-stone-400"
      }`}
    >
      <Handle type="target" position={Position.Left} className="opacity-0" />
      <div className="truncate text-[13px] leading-tight font-medium">{data.bank}</div>
      {data.amount ? <div className="mt-1 truncate text-[12px] leading-tight text-[#9a3412]">{data.amount}</div> : null}
      <div className="mt-1 truncate text-[11px] leading-tight opacity-0 group-hover:opacity-100">{data.entity}</div>
      <Handle type="source" position={Position.Right} className="opacity-0" />
    </div>
  );
}

const nodeTypes = { party: PartyNode };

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
      void fitView({ padding: "8%", duration: 0 });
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

function positions(pattern: "CYCLE" | "FAN-OUT", hops: Hop[]) {
  const place = new Map<string, { x: number; y: number }>();
  if (pattern === "CYCLE") {
    const order = hops.map((hop) => hop.from);
    const count = order.length;
    let scale = 1;
    let points = order.map(() => ({ x: 0, y: 0 }));
    for (let attempt = 0; attempt < 18; attempt += 1) {
      const rx = (NODE_W + GAP) * scale;
      const ry = (NODE_H + GAP) * 1.35 * scale;
      points = order.map((_, index) => {
        const angle = -Math.PI / 2 + (index / count) * Math.PI * 2;
        return { x: Math.cos(angle) * rx, y: Math.sin(angle) * ry };
      });
      if (points.every((point, index) => boxesClear(point, points[(index + 1) % count]))) break;
      scale *= 1.15;
    }
    order.forEach((party, index) => place.set(party.account, points[index]));
    return place;
  }

  const origin = hops[0].from;
  const step = NODE_H + GAP;
  place.set(origin.account, { x: 0, y: ((hops.length - 1) * step) / 2 });
  hops.forEach((hop, index) => {
    place.set(hop.to.account, { x: NODE_W + 200, y: index * step });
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
}: {
  pattern: "CYCLE" | "FAN-OUT";
  hops: Hop[];
  shown: number;
  className?: string;
  emphasizeLatest?: boolean;
  highlight?: boolean;
}) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const place = positions(pattern, hops);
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
    arrived.set(hop.to.account, money(hop.amount_paid, hop.payment_currency));
  });

  const nodes: Node<PartyData>[] = [...parties.entries()].map(([account, party]) => ({
    id: account,
    type: "party",
    position: place.get(account) ?? { x: 0, y: 0 },
    data: {
      bank: party.bank_name,
      entity: party.entity_name,
      amount: arrived.get(account),
      seen: seen.has(account),
      marked: highlight && seen.has(account),
    },
    draggable: false,
    connectable: false,
    width: NODE_W,
    height: NODE_H,
    style: { zIndex: 2 },
  }));

  const edges: Edge[] = hops.map((hop, index) => {
    const visible = index < shown;
    const latest = emphasizeLatest && !highlight && index === shown - 1;
    const marked = highlight && visible;
    return {
      id: `${hop.from.account}-${hop.to.account}-${index}`,
      source: hop.from.account,
      target: hop.to.account,
      animated: latest,
      style: {
        stroke: marked || latest ? "#9a3412" : visible ? "#44403c" : "#d6d3d1",
        strokeWidth: marked || latest ? 2.5 : 1.5,
      },
    };
  });

  return (
    <div
      ref={setContainer}
      className={`overflow-hidden rounded-lg border border-stone-300 bg-[#f6f3ee] ${className ?? "h-[720px]"}`}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: "8%" }}
        minZoom={0.2}
        proOptions={{ hideAttribution: true }}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
        panOnDrag
        zoomOnScroll
        style={{ background: "#f6f3ee" }}
      >
        <KeepFitted container={container} revision={shown} />
        <Background color="#e7e5e4" gap={18} />
      </ReactFlow>
    </div>
  );
}
