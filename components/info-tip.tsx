"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Info } from "lucide-react";

export function InfoTip({
  label,
  children,
  className,
  tipClassName,
}: {
  label: string;
  children: ReactNode;
  className?: string;
  tipClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLSpanElement>(null);
  const tipId = useId();

  useEffect(() => {
    if (!open) return;
    function onPointer(event: MouseEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("mousedown", onPointer);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onPointer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <span ref={root} className={`relative inline-flex shrink-0 align-middle ${className ?? ""}`}>
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-controls={tipId}
        onClick={() => setOpen((value) => !value)}
        className="inline-grid size-[1.1em] cursor-pointer place-items-center text-stone-400 transition-colors hover:text-stone-600"
      >
        <Info className="h-[0.85em] w-[0.85em]" strokeWidth={1.75} aria-hidden />
      </button>
      {open ? (
        <p
          id={tipId}
          role="tooltip"
          className={`absolute top-full z-20 mt-2 w-64 rounded-md border border-stone-300 bg-white px-3 py-2 text-left font-serif text-sm leading-snug text-stone-900 normal-case shadow-[0_8px_20px_rgba(28,25,23,0.12)] ${tipClassName ?? "left-0"}`}
        >
          {children}
        </p>
      ) : null}
    </span>
  );
}
