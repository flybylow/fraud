"use client";

import { useEffect, useState } from "react";
import { useSupervision } from "@/components/supervision";

export function Snackbar() {
  const { notice } = useSupervision();
  const [text, setText] = useState<string | null>(null);
  const [phase, setPhase] = useState<"in" | "out">("in");

  useEffect(() => {
    if (!notice) return;
    setText(notice.message);
    setPhase("in");
    const hold = window.setTimeout(() => setPhase("out"), 4200);
    const clear = window.setTimeout(() => setText(null), 4850);
    return () => {
      window.clearTimeout(hold);
      window.clearTimeout(clear);
    };
  }, [notice]);

  if (!text) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-8 z-40 flex justify-center px-6">
      <p
        role="status"
        className={`flex items-center gap-3 border border-stone-300 bg-white px-4 py-3 shadow-[0_10px_28px_rgba(28,25,23,0.14)] ${
          phase === "in" ? "note-in" : "note-out"
        }`}
      >
        <span className="h-3.5 w-1 shrink-0 bg-[#9a3412]" aria-hidden />
        <span className="font-serif text-base leading-snug text-stone-900">{text}</span>
      </p>
    </div>
  );
}
