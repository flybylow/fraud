"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { DRIFT_MS, RUNNING_FLOOR, STILL_RUNNING } from "@/lib/fleet";

export type AuditAction = "approve" | "redirect" | "dismiss" | "file" | "clear";

export type AuditEntry = {
  id: string;
  at: string;
  caseId: string;
  name: string;
  action: AuditAction;
  note?: string;
  outcome: string;
};

type Audit = {
  acted: Record<string, AuditAction>;
  log: AuditEntry[];
};

export type Notice = { id: number; message: string };

type Run = {
  progress: number;
  playing: boolean;
};

type Store = Audit & {
  ready: boolean;
  progress: number;
  playing: boolean;
  finished: number;
  notice: Notice | null;
  /** Next open case to visit after a decision; drives the accent circle cue in nav + arrows. */
  cueId: string | null;
  record: (entry: Omit<AuditEntry, "id" | "at">) => void;
  withdraw: (caseId: string) => void;
  notify: (message: string) => void;
  cue: (caseId: string | null) => void;
  start: (origin?: InkOrigin) => void;
  pause: () => void;
  finish: () => void;
  setDrifting: (value: boolean) => void;
};

const EMPTY: Audit = { acted: {}, log: [] };
const DESK: Run = { progress: 1, playing: false };
const BEGINNING: Run = { progress: 0, playing: false };
export const RUN_MS = 3_500;
export const TICK_MS = 150;

export type InkOrigin = { x: number; y: number; w: number; h: number };

let inkOrigin: InkOrigin | null = null;

export function readInkOrigin() {
  return inkOrigin;
}

function isInkOrigin(value: unknown): value is InkOrigin {
  if (!value || typeof value !== "object") return false;
  const box = value as InkOrigin;
  return [box.x, box.y, box.w, box.h].every((part) => typeof part === "number");
}

const SupervisionContext = createContext<Store | null>(null);
const STORAGE_KEY = "muster-audit";
const RUN_KEY = "muster-run";
let leaving = false;

function readAudit(): Audit {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    const saved = JSON.parse(raw) as Audit;
    if (!saved.acted || !saved.log) return EMPTY;
    return saved;
  } catch {
    return EMPTY;
  }
}

function readRun(): Run {
  try {
    const raw = sessionStorage.getItem(RUN_KEY);
    if (!raw) return BEGINNING;
    const saved = JSON.parse(raw) as Run;
    if (typeof saved.progress !== "number") return BEGINNING;
    return { progress: Math.min(1, Math.max(0, saved.progress)), playing: Boolean(saved.playing) };
  } catch {
    return BEGINNING;
  }
}

export function restartDefault() {
  leaving = true;
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(EMPTY));
  sessionStorage.setItem(RUN_KEY, JSON.stringify(DESK));
  window.location.assign("/");
}

export function restartBeginning() {
  leaving = true;
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(EMPTY));
  sessionStorage.setItem(RUN_KEY, JSON.stringify(BEGINNING));
  window.location.assign("/");
}

export function SupervisionProvider({ children }: { children: ReactNode }) {
  const [audit, setAudit] = useState<Audit | null>(null);
  const [run, setRun] = useState<Run | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [cueId, setCueId] = useState<string | null>(null);
  const [finished, setFinished] = useState(0);
  const [drifting, setDrifting] = useState(false);

  useEffect(() => {
    setAudit(readAudit());
    setRun(readRun());
  }, []);

  useEffect(() => {
    if (!audit || leaving) return;
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(audit));
  }, [audit]);

  useEffect(() => {
    if (!run || leaving) return;
    sessionStorage.setItem(RUN_KEY, JSON.stringify(run));
  }, [run]);

  useEffect(() => {
    if (!run?.playing) return;
    const timer = window.setInterval(() => {
      setRun((previous) => {
        if (!previous?.playing) return previous;
        const progress = Math.min(1, previous.progress + TICK_MS / RUN_MS);
        return { progress, playing: progress < 1 };
      });
    }, TICK_MS);
    return () => window.clearInterval(timer);
  }, [run?.playing]);

  useEffect(() => {
    if (!drifting || !run || run.progress < 1) return;
    const ceiling = STILL_RUNNING - RUNNING_FLOOR;
    const timer = window.setInterval(() => {
      setFinished((value) => Math.min(ceiling, value + 1));
    }, DRIFT_MS);
    return () => window.clearInterval(timer);
  }, [drifting, run, run?.progress]);

  const store = useMemo<Store>(() => {
    const current = audit ?? EMPTY;
    const progress = run?.progress ?? 1;
    return {
      ...current,
      ready: audit !== null && run !== null,
      progress,
      playing: run?.playing ?? false,
      finished,
      notice,
      cueId,
      setDrifting,
      cue: (caseId) => setCueId(caseId),
      start: (origin?: InkOrigin) => {
        if (isInkOrigin(origin)) inkOrigin = origin;
        setRun((previous) => {
          const currentRun = previous ?? DESK;
          if (currentRun.progress >= 1) return currentRun;
          return { ...currentRun, playing: true };
        });
      },
      pause: () => {
        setRun((previous) => (previous ? { ...previous, playing: false } : previous));
      },
      finish: () => {
        setRun({ progress: 1, playing: false });
      },
      notify: (message: string) => setNotice({ id: Date.now(), message }),
      record: (entry) => {
        const next: AuditEntry = {
          ...entry,
          id: `${entry.caseId}-${Date.now()}`,
          at: new Date().toISOString(),
        };
        setAudit((previous) => {
          const base = previous ?? EMPTY;
          return {
            log: [next, ...base.log],
            acted: { ...base.acted, [entry.caseId]: entry.action },
          };
        });
      },
      withdraw: (caseId) => {
        setCueId(null);
        setAudit((previous) => {
          const base = previous ?? EMPTY;
          const acted = { ...base.acted };
          delete acted[caseId];
          return {
            acted,
            log: base.log.filter((item) => item.caseId !== caseId),
          };
        });
      },
    };
  }, [audit, cueId, finished, notice, run]);

  return <SupervisionContext.Provider value={store}>{children}</SupervisionContext.Provider>;
}

export function useSupervision() {
  const store = useContext(SupervisionContext);
  if (!store) throw new Error("useSupervision must be used inside SupervisionProvider");
  return store;
}
