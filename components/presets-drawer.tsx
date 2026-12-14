"use client";

import { AgentAvatar } from "@/components/agent-avatar";
import { restartBeginning, restartDefault } from "@/components/supervision";

export function PresetsDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <div className={`fixed inset-0 z-30 ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <button
        type="button"
        aria-label="Close presets"
        className={`absolute inset-0 bg-stone-900/20 transition-opacity ${open ? "opacity-100" : "opacity-0"}`}
        onClick={onClose}
        tabIndex={open ? 0 : -1}
      />
      <aside
        inert={!open}
        className={`absolute top-0 right-0 flex h-full w-72 flex-col border-l border-stone-200 bg-[#f6f3ee] px-5 py-6 shadow-lg transition-transform duration-200 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <p className="text-[11px] tracking-[0.16em] text-stone-500 uppercase">Presets</p>
        <button
          type="button"
          onClick={() => restartDefault()}
          className="mt-4 rounded-md border border-stone-300 bg-white px-3 py-3 text-left"
        >
          <span className="block text-sm text-stone-900">Default start</span>
          <span className="mt-1 block text-xs leading-5 text-stone-500">
            The desk, before any clicks.
          </span>
        </button>
        <button
          type="button"
          onClick={() => restartBeginning()}
          className="mt-2 rounded-md border border-stone-300 bg-white px-3 py-3 text-left"
        >
          <span className="block text-sm text-stone-900">Beginning</span>
          <span className="mt-1 block text-xs leading-5 text-stone-500">
            Nothing has started.
          </span>
        </button>
      </aside>
    </div>
  );
}
