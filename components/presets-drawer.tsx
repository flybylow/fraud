"use client";

import { restartBeginning, restartDefault } from "@/components/supervision";

export function PresetsDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <div className={`desk-presets ${open ? "is-open" : ""}`} aria-hidden={!open}>
      <button
        type="button"
        aria-label="Close presets"
        className="desk-presets-scrim"
        onClick={onClose}
        tabIndex={open ? 0 : -1}
      />
      <aside inert={!open} className="desk-presets-panel">
        <p className="desk-presets-eyebrow">Presets</p>
        <button type="button" onClick={() => restartBeginning()} className="desk-presets-item">
          <span className="desk-presets-title">Beginning</span>
          <span className="desk-presets-copy">Nothing has started.</span>
        </button>
        <button type="button" onClick={() => restartDefault()} className="desk-presets-item">
          <span className="desk-presets-title">Default start</span>
          <span className="desk-presets-copy">The desk, before any clicks.</span>
        </button>
      </aside>
    </div>
  );
}
