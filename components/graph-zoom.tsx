"use client";

import { Panel, useReactFlow } from "@xyflow/react";

function ZoomGlyph({ kind }: { kind: "in" | "out" }) {
  return (
    <svg viewBox="0 0 16 16" width="10" height="10" aria-hidden>
      <path
        d={kind === "in" ? "M3.5 8h9M8 3.5v9" : "M3.5 8h9"}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Quiet plus / minus for the case graph — desk tokens, smaller than default RF controls. */
export function GraphZoom() {
  const { zoomIn, zoomOut } = useReactFlow();

  return (
    <Panel position="bottom-right" className="desk-graph-zoom">
      <button type="button" aria-label="Zoom in" onClick={() => zoomIn({ duration: 180 })}>
        <ZoomGlyph kind="in" />
      </button>
      <button type="button" aria-label="Zoom out" onClick={() => zoomOut({ duration: 180 })}>
        <ZoomGlyph kind="out" />
      </button>
    </Panel>
  );
}
