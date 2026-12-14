"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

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

type Store = Audit & {
  ready: boolean;
  notice: Notice | null;
  record: (entry: Omit<AuditEntry, "id" | "at">) => void;
  withdraw: (caseId: string) => void;
  notify: (message: string) => void;
};

const EMPTY: Audit = { acted: {}, log: [] };

const SupervisionContext = createContext<Store | null>(null);
const STORAGE_KEY = "muster-audit";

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

export function restartDefault() {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(EMPTY));
  window.location.assign("/");
}

export function SupervisionProvider({ children }: { children: ReactNode }) {
  const [audit, setAudit] = useState<Audit | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  useEffect(() => {
    setAudit(readAudit());
  }, []);

  useEffect(() => {
    if (!audit) return;
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(audit));
  }, [audit]);

  const store = useMemo<Store>(() => {
    const current = audit ?? EMPTY;
    return {
      ...current,
      ready: audit !== null,
      notice,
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
  }, [audit, notice]);

  return <SupervisionContext.Provider value={store}>{children}</SupervisionContext.Provider>;
}

export function useSupervision() {
  const store = useContext(SupervisionContext);
  if (!store) throw new Error("useSupervision must be used inside SupervisionProvider");
  return store;
}
