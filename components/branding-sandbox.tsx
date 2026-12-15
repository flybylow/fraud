"use client";

import { useState } from "react";
import Link from "next/link";
import { Info, Moon, Sun } from "lucide-react";
import { Logo } from "@/components/logo";
import type { Pattern } from "@/lib/cases";

type Status = "needs" | "caught" | "missed";

type AgentRow = {
  id: string;
  slot: string;
  pattern: Pattern;
  text: string;
  status: Status;
};

const SLOTS = ["01", "02", "03", "04", "05", "06", "07"];

const SINGLES: AgentRow[] = [
  {
    id: "cycle",
    slot: "01",
    pattern: "CYCLE",
    text: "The money came back to the company that sent it.",
    status: "needs",
  },
  {
    id: "fan-in",
    slot: "03",
    pattern: "FAN-IN",
    text: "Ten accounts paid one, in dollars.",
    status: "needs",
  },
  {
    id: "gather",
    slot: "04",
    pattern: "GATHER-SCATTER",
    text: "Two accounts paid one, then the money went back out.",
    status: "needs",
  },
  {
    id: "scatter",
    slot: "06",
    pattern: "SCATTER-GATHER",
    text: "One account paid two others, in riyals, then the money came back together.",
    status: "needs",
  },
  {
    id: "stack",
    slot: "07",
    pattern: "STACK",
    text: "Payments moved in separate pairs from the same account.",
    status: "needs",
  },
];

const CLUSTER = {
  name: "One account paying many others",
  members: [
    {
      id: "fan",
      pattern: "FAN-OUT" as Pattern,
      text: "One account paid nine others, in seven currencies.",
      status: "needs" as Status,
    },
    {
      id: "fan-wide",
      pattern: "FAN-OUT" as Pattern,
      text: "One account paid sixteen others, in euros, yuan, and dollars.",
      status: "needs" as Status,
    },
  ],
};

function PatternIcon({ pattern }: { pattern: Pattern }) {
  if (pattern === "CYCLE") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden>
        <path d="M7 12a5 5 0 0 1 8.5-3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M17 12a5 5 0 0 1-8.5 3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M15 6.5 16.2 9.2 13.4 8.4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (pattern === "FAN-OUT") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden>
        <circle cx="12" cy="12" r="1.6" fill="currentColor" />
        <path d="M13.4 10.6 17 7M14 12h4.2M13.4 13.4 17 17M10.6 13.4 7 17M10 12H5.8M10.6 10.6 7 7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (pattern === "FAN-IN") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden>
        <path d="M5 7c2.4 2 4.4 4 6 5M5 12h6M5 17c2.4-2 4.4-4 6-5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        <rect x="11.2" y="9" width="7.2" height="6" rx="1.4" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    );
  }
  if (pattern === "GATHER-SCATTER") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden>
        <path d="M5 8c3 2 5 4 6 4s3-2 6-4M5 16c3-2 5-4 6-4s3 2 6 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (pattern === "SCATTER-GATHER") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden>
        <path d="M5 12c3-3.5 5-3.5 7-3.5S15 8.5 19 12M5 12c3 3.5 5 3.5 7 3.5S15 15.5 19 12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M6 9h12M5 12h14M4 15h16" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function StatusMark({ status }: { status: Status }) {
  if (status === "needs") {
    return (
      <span className="branding-status">
        <span className="branding-dot" />
        Needs inspection
      </span>
    );
  }
  if (status === "caught") {
    return (
      <span className="branding-status is-muted">
        <span className="branding-dot is-ink" />
        Caught
      </span>
    );
  }
  return (
    <span className="branding-status is-muted">
      <span className="branding-dot is-hairline" />
      Missed
    </span>
  );
}

export function BrandingSandbox() {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  return (
    <div className="branding-root" data-theme={theme}>
      <div className="branding-frame">
        <header className="branding-nav" aria-label="Branding sandbox navigation">
          <Link href="/" className="branding-brand" aria-label="Fraudster home">
            <Logo size={18} title="" className="branding-brand-mark" tone="current" />
            <span className="branding-wordmark">Fraudster</span>
          </Link>
          <div className="branding-inspect">
            <span className="branding-inspect-label">Inspect</span>
            {SLOTS.map((slot, index) => (
              <span key={slot} className={`branding-slot ${index > 4 ? "is-muted" : ""}`}>
                {slot}
              </span>
            ))}
          </div>
          <div className="branding-counts">
            <div>
              <span>Running </span>
              <strong>(13,952)</strong>
            </div>
            <div>
              <span>Done </span>
              <strong>(226,041)</strong>
            </div>
          </div>
        </header>

        <div className="branding-task">
          <div className="branding-headline-row">
            <h1 className="branding-headline">
              You supervise a fleet of agents that detect fraudulent transactions
            </h1>
            <button type="button" className="branding-info" aria-label="About this desk">
              <Info size={11} strokeWidth={1.75} aria-hidden />
            </button>
          </div>
          <div className="branding-task-actions">
            <button type="button" className="branding-pause">
              Pause
            </button>
            <button type="button" className="branding-restart">
              Restart analyze
            </button>
          </div>
        </div>

        <div className="branding-desk">
          <section aria-label="Agents to inspect">
            <p className="branding-eyebrow">Agents to inspect</p>
            <div className="branding-grid">
              <div className="branding-grid-head" aria-hidden>
                <span>#</span>
                <span>Pattern</span>
                <span>Status</span>
              </div>

              <button type="button" className="branding-row">
                <span className="branding-token">
                  <PatternIcon pattern={SINGLES[0].pattern} />
                </span>
                <p className="branding-agent-text">{SINGLES[0].text}</p>
                <StatusMark status={SINGLES[0].status} />
              </button>

              <div className="branding-cluster">
                <div className="branding-cluster-head">
                  <span className="branding-pill">Repeating pattern</span>
                  <span className="branding-cluster-name">{CLUSTER.name}</span>
                </div>
                <div className="branding-members">
                  {CLUSTER.members.map((member) => (
                    <button type="button" key={member.id} className="branding-member">
                      <span className="branding-token is-sm">
                        <PatternIcon pattern={member.pattern} />
                      </span>
                      <p className="branding-agent-text">{member.text}</p>
                      <StatusMark status={member.status} />
                    </button>
                  ))}
                </div>
              </div>

              {SINGLES.slice(1).map((row) => (
                <button type="button" key={row.id} className="branding-row">
                  <span className="branding-token">
                    <PatternIcon pattern={row.pattern} />
                  </span>
                  <p className="branding-agent-text">{row.text}</p>
                  <StatusMark status={row.status} />
                </button>
              ))}
            </div>
          </section>

          <aside className="branding-stats" aria-label="Your statistics">
            <p className="branding-eyebrow">Your statistics</p>
            <div className="branding-stat">
              <p className="branding-stat-key">
                <a href="#caught">Caught (0)</a>
              </p>
              <p className="branding-stat-desc">A wrong proposal you sent back.</p>
            </div>
            <div className="branding-stat">
              <p className="branding-stat-key">
                <a href="#missed">Missed (0)</a>
              </p>
              <p className="branding-stat-desc">A wrong proposal you accepted.</p>
            </div>
          </aside>
        </div>

        <p className="branding-note">
          Hidden archive — `/branding` is not linked and is noindex. Live desk at `/` now uses this direction. Keep for later branding tests.
        </p>
      </div>

      <div className="branding-footer">
        <button
          type="button"
          className="branding-theme"
          aria-label={theme === "light" ? "Switch to dark" : "Switch to light"}
          onClick={() => setTheme((value) => (value === "light" ? "dark" : "light"))}
        >
          {theme === "light" ? <Moon size={14} strokeWidth={1.6} /> : <Sun size={14} strokeWidth={1.6} />}
        </button>
        <button type="button">Skip</button>
      </div>
    </div>
  );
}
