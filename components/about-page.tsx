"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { DeskBrand } from "@/components/desk-brand";
import { PatternToken } from "@/components/pattern-token";

function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      node.classList.add("is-in");
      return;
    }
    const root = document.querySelector(".desk-root");
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        }
      },
      { root: root instanceof Element ? root : null, threshold: 0.08, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={`desk-about-reveal ${className}`.trim()}>
      {children}
    </div>
  );
}

function HeroDots() {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const CX = 120;
    const CY = 120;
    const RAD = 92;
    type Speck = { c: SVGCircleElement; x: number; y: number; vx: number; vy: number };
    const points: Speck[] = [];
    for (let i = 0; i < 96; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const rr = Math.sqrt(Math.random()) * RAD;
      const x = CX + Math.cos(a) * rr;
      const y = CY + Math.sin(a) * rr;
      const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      const r = Math.random() * 1.7 + 0.5;
      circle.setAttribute("cx", String(x));
      circle.setAttribute("cy", String(y));
      circle.setAttribute("r", String(r));
      circle.setAttribute("opacity", (Math.random() * 0.5 + 0.25).toFixed(2));
      svg.appendChild(circle);
      points.push({
        c: circle,
        x,
        y,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
      });
    }
    if (reduce) return;
    let frame = 0;
    const tick = () => {
      for (const p of points) {
        p.x += p.vx;
        p.y += p.vy;
        const dx = p.x - CX;
        const dy = p.y - CY;
        if (dx * dx + dy * dy > RAD * RAD) {
          const dd = Math.sqrt(dx * dx + dy * dy) || 1;
          const nx = dx / dd;
          const ny = dy / dd;
          const dot = p.vx * nx + p.vy * ny;
          p.vx -= 2 * dot * nx;
          p.vy -= 2 * dot * ny;
          p.x = CX + nx * RAD;
          p.y = CY + ny * RAD;
        }
        p.c.setAttribute("cx", p.x.toFixed(1));
        p.c.setAttribute("cy", p.y.toFixed(1));
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      while (svg.firstChild) svg.removeChild(svg.firstChild);
    };
  }, []);

  return <svg ref={ref} className="desk-about-dots" viewBox="0 0 240 240" aria-hidden />;
}

const LIVE = "https://fraudster.vercel.app/";

export function AboutPage() {
  return (
    <div className="desk-about">
      <header className="desk-about-bar">
        <div className="desk-about-brand-block">
          <DeskBrand />
          <p className="desk-eyebrow desk-about-bar-label">Case study</p>
        </div>
      </header>

      <section className="desk-about-hero">
        <div className="desk-about-hero-cloud" aria-hidden>
          <HeroDots />
        </div>
        <div className="desk-about-hero-copy">
          <Reveal>
            <h1 className="desk-about-title">Fraudster</h1>
          </Reveal>
          <Reveal>
            <p className="desk-about-lede">
              Trace money-laundering with a fleet of AI agents.
            </p>
          </Reveal>
          <Reveal>
            <p className="desk-about-hero-url">
              <a href={LIVE} target="_blank" rel="noreferrer">
                fraudster.vercel.app
              </a>
              <span className="desk-about-hero-by"> by </span>
              <a href="#who">Ward De Muynck</a>
            </p>
          </Reveal>
        </div>
      </section>

      <section className="desk-about-section">
        <div className="desk-about-problem-split">
          <div className="desk-about-problem-copy">
            <Reveal>
              <p className="desk-eyebrow">The problem</p>
              <h2 className="desk-about-h2">Finding fraud in millions of transactions.</h2>
            </Reveal>
            <Reveal>
              <p className="desk-about-lead">
                The user is a compliance analyst. Their day is a firehose of anti-money-laundering alerts, and the real
                cases hide as patterns across accounts and currencies.
              </p>
              <p className="desk-about-closer">A person cannot review every payment. Agents can.</p>
            </Reveal>
          </div>
          <Reveal>
            <aside className="desk-about-dataset" aria-label="IBM AML dataset">
              <p className="desk-about-dataset-brand">Built with</p>
              <p className="desk-about-dataset-title">IBM AML dataset</p>
              <p className="desk-about-dataset-desc">Labelled synthetic benchmark.</p>
              <div className="desk-about-dataset-grid">
                <div className="desk-about-stat">
                  <p className="desk-about-stat-n">5M+</p>
                  <p className="desk-about-stat-l">Payments</p>
                </div>
                <div className="desk-about-stat">
                  <p className="desk-about-stat-n">~5k</p>
                  <p className="desk-about-stat-l">Laundering</p>
                </div>
                <div className="desk-about-stat">
                  <p className="desk-about-stat-n">8</p>
                  <p className="desk-about-stat-l">Types</p>
                </div>
              </div>
            </aside>
          </Reveal>
        </div>
      </section>

      <section className="desk-about-section desk-about-section-band is-dots">
        <Reveal>
          <p className="desk-eyebrow">The solution</p>
          <h2 className="desk-about-h2">A desk that supervises the fleet, not a log that drowns you.</h2>
          <p className="desk-about-sub">
            Agents work alone on the ordinary cases. You only meet the exceptions. AI proposes, you decide.
          </p>
        </Reveal>
        <div className="desk-about-beats">
          <Reveal>
            <article className="desk-about-beat">
              <div className="desk-about-viz" aria-hidden>
                <div className="desk-about-mq">
                  <div className="desk-about-mq-r">
                    <span className="desk-about-mq-c" />
                    <span className="desk-about-mq-ln" />
                    <span className="desk-about-mq-fl" />
                  </div>
                  <div className="desk-about-mq-r">
                    <span className="desk-about-mq-c" />
                    <span className="desk-about-mq-ln is-70" />
                    <span className="desk-about-mq-fl" />
                  </div>
                  <div className="desk-about-mq-r">
                    <span className="desk-about-mq-c" />
                    <span className="desk-about-mq-ln is-85" />
                    <span className="desk-about-mq-fl" />
                  </div>
                  <div className="desk-about-mq-r">
                    <span className="desk-about-mq-c" />
                    <span className="desk-about-mq-ln is-60" />
                    <span className="desk-about-mq-fl" />
                  </div>
                </div>
              </div>
              <p className="desk-about-beat-num">01</p>
              <h3 className="desk-about-h3">Scan the exceptions</h3>
              <p className="desk-about-body">
                Not every alert. Only the proposals that need a person. One grid, related patterns together.
              </p>
            </article>
          </Reveal>
          <Reveal>
            <article className="desk-about-beat">
              <div className="desk-about-viz" aria-hidden>
                <svg viewBox="0 0 220 108" width="100%" height="100%">
                  <g stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.3" fill="none">
                    <path d="M70,36 C110,42 120,58 150,56" />
                    <path d="M70,74 C110,68 120,56 150,58" />
                  </g>
                  <rect x="24" y="26" width="46" height="20" rx="4" fill="var(--br-surface)" stroke="var(--br-hairline)" />
                  <rect x="24" y="64" width="46" height="20" rx="4" fill="var(--br-surface)" stroke="var(--br-hairline)" />
                  <rect x="150" y="44" width="50" height="22" rx="4" fill="var(--br-surface)" stroke="var(--br-accent)" />
                  <circle cx="156" cy="40" r="3" fill="var(--br-accent)" className="desk-about-subpulse" />
                </svg>
              </div>
              <p className="desk-about-beat-num">02</p>
              <h3 className="desk-about-h3">Read the case with Claude</h3>
              <p className="desk-about-body">
                Same evidence for you and the model: finding, recommendation, money-flow graph.
              </p>
            </article>
          </Reveal>
          <Reveal>
            <article className="desk-about-beat">
              <div className="desk-about-viz desk-about-viz-center" aria-hidden>
                <span className="desk-btn desk-btn-outline">Clear</span>
                <span className="desk-btn desk-btn-fill">Report it</span>
              </div>
              <p className="desk-about-beat-num">03</p>
              <h3 className="desk-about-h3">Make the call</h3>
              <p className="desk-about-body">
                Report it files the case. Clear lets it go.
              </p>
            </article>
          </Reveal>
        </div>
      </section>

      <section className="desk-about-section desk-about-section-band is-wash">
        <Reveal>
          <p className="desk-eyebrow">The exception desk</p>
          <h2 className="desk-about-h2">Why you only see a handful of messages.</h2>
          <p className="desk-about-sub">
            Most agents finish on their own into Done. Inspect only holds the cases that still need a person. When two
            open cases share the same IBM pattern, they sit together as a Repeating twin.
          </p>
        </Reveal>
        <div className="desk-about-flow">
          <Reveal className="desk-about-flow-step">
            <article className="desk-about-beat">
              <h3 className="desk-about-h3">Case agents</h3>
              <p className="desk-about-body">
                One agent per case. Each returns a short finding and a recommended call on the payments in that case.
              </p>
            </article>
          </Reveal>
          <div className="desk-about-flow-bridge is-many" aria-hidden>
            <span />
            <span />
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>
          <Reveal className="desk-about-flow-step">
            <article className="desk-about-beat">
              <h3 className="desk-about-h3">Inspect</h3>
              <p className="desk-about-body">
                Only the open exceptions land here. Same IBM pattern, same twin: the two fan-outs share one Repeating
                block because the dataset already labels that shape.
              </p>
            </article>
          </Reveal>
          <div className="desk-about-flow-bridge is-one" aria-hidden>
            <span />
          </div>
          <Reveal className="desk-about-flow-step">
            <article className="desk-about-beat">
              <h3 className="desk-about-h3">Your desk</h3>
              <p className="desk-about-body">
                AI proposes, you decide. Clear or Report it. The rest never becomes a message in your queue.
              </p>
            </article>
          </Reveal>
        </div>
      </section>

      <section className="desk-about-section desk-about-aside">
        <Reveal>
          <div className="desk-about-aside-row">
            <aside className="desk-about-score" aria-hidden>
              <p className="desk-about-score-eyebrow">Your stats</p>
              <div className="desk-about-score-stat">
                <p className="desk-about-score-key">
                  Caught <span className="tabular-nums">(2)</span>
                </p>
                <p className="desk-about-score-desc">A wrong proposal you sent back.</p>
              </div>
              <div className="desk-about-score-stat">
                <p className="desk-about-score-key">
                  Missed <span className="tabular-nums">(1)</span>
                </p>
                <p className="desk-about-score-desc">A wrong proposal you accepted.</p>
              </div>
            </aside>
            <div className="desk-about-aside-copy">
              <p className="desk-about-aside-label">Catch rate</p>
              <p className="desk-about-aside-body">
                A few proposals are planted wrong on purpose. The IBM dataset already marks those faults, so we can score
                Caught and Missed at once. In real ops that proof comes later: someone has to catch the miss and reopen
                the case.
              </p>
              <p className="desk-about-aside-body">
                The score is self-evaluation: how often you notice a bad proposal instead of rubber-stamping it.
              </p>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="desk-about-section">
        <Reveal>
          <p className="desk-eyebrow">The case view</p>
          <h2 className="desk-about-h2">A graph that plays the money back.</h2>
          <p className="desk-about-sub">
            Each case is real transactions on a timeline. You can replay how the money moved.
          </p>
        </Reveal>
        <Reveal>
          <figure className="desk-about-figure desk-about-figure-solo">
            <Image
              src="/about/graph-dark.jpg"
              alt="The case graph in dark theme"
              width={1200}
              height={700}
              className="desk-about-img is-dark-frame"
            />
          </figure>
        </Reveal>
      </section>

      <section className="desk-about-section desk-about-section-band is-wash">
        <div className="desk-about-ds-row">
          <Reveal className="desk-about-ds-copy">
            <p className="desk-eyebrow">The design system</p>
            <h2 className="desk-about-h2">One system that ships as code.</h2>
            <p className="desk-about-sub">
              Pattern mark, then the case title on every agent screen, then the tokens that paint it.
            </p>
          </Reveal>
          <div className="desk-about-ladder is-row">
            <article className="desk-about-ladder-card">
              <p className="desk-about-ladder-label">Element</p>
              <div className="desk-about-ladder-stage">
                <PatternToken pattern="FAN-IN" size="lg" />
              </div>
            </article>
            <div className="desk-about-flow-bridge is-one desk-about-ladder-bridge" aria-hidden>
              <span />
            </div>
            <article className="desk-about-ladder-card is-wide">
              <p className="desk-about-ladder-label">Component</p>
              <div className="desk-about-ladder-stage is-agent">
                <div className="desk-about-ladder-agent" aria-hidden>
                  <PatternToken pattern="FAN-IN" size="md" />
                  <div className="desk-about-ladder-agent-copy">
                    <p className="desk-about-ladder-agent-name">Agent 04</p>
                    <p className="desk-about-ladder-agent-detected">
                      <span className="label">Detected </span>
                      <span>a fan-in</span>
                    </p>
                  </div>
                </div>
              </div>
            </article>
            <div className="desk-about-flow-bridge is-one desk-about-ladder-bridge" aria-hidden>
              <span />
            </div>
            <article className="desk-about-ladder-card">
              <p className="desk-about-ladder-label">Tokens</p>
              <div className="desk-about-ladder-stage is-tokens">
                <div className="desk-about-token-chip">
                  <span className="desk-about-token-swatch is-ink" aria-hidden />
                  <span className="desk-about-token-name">--br-ink</span>
                </div>
                <div className="desk-about-token-chip">
                  <span className="desk-about-token-type-mark is-serif">Aa</span>
                  <span className="desk-about-token-name">--br-serif</span>
                </div>
                <div className="desk-about-token-chip">
                  <span className="desk-about-token-type-mark">Aa</span>
                  <span className="desk-about-token-name">--br-mono</span>
                </div>
                <div className="desk-about-token-chip">
                  <span className="desk-about-token-swatch is-muted" aria-hidden />
                  <span className="desk-about-token-name">--br-muted</span>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="desk-about-section desk-about-section-band is-ink">
        <Reveal>
          <p className="desk-eyebrow">Systems</p>
          <h2 className="desk-about-h2">The tech stack.</h2>
          <p className="desk-about-body desk-about-ink-lead">
            Built with React, Node, and TypeScript. The interesting engineering is how Claude, the queue, and the graph
            fit together without letting the model own the decision.
          </p>
        </Reveal>
        <div className="desk-about-sys-split">
          <div className="desk-about-sys">
            <Reveal>
              <details className="desk-about-sys-row">
                <summary>
                  <span className="desk-about-sys-title">Case reading API</span>
                  <span className="desk-about-sys-skim">Claude Haiku → cache → prepared fallback</span>
                </summary>
                <p className="desk-about-sys-more">
                  `/api/read` posts a case brief to Anthropic Messages (`claude-haiku-4-5`), asks for JSON only, stores a
                  successful reading on disk, and serves that cache when the live call fails. Cases that are not
                  live-read use a prepared proposal so the catch rate still works offline.
                </p>
              </details>
            </Reveal>
            <Reveal>
              <details className="desk-about-sys-row">
                <summary>
                  <span className="desk-about-sys-title">Inspect queue</span>
                  <span className="desk-about-sys-skim">Session-backed exceptions; twins from IBM pattern labels</span>
                </summary>
                <p className="desk-about-sys-more">
                  Open cases live in Inspect until you act; Done holds the rest. A session audit keeps decisions when you
                  leave and return. When two open cases share an IBM pattern, the desk groups them as Repeating. There is
                  no LangGraph commander in this build: that orchestration choice is documented, not wired.
                </p>
              </details>
            </Reveal>
            <Reveal>
              <details className="desk-about-sys-row">
                <summary>
                  <span className="desk-about-sys-title">Money-flow graph</span>
                  <span className="desk-about-sys-skim">Payments as nodes and edges, replayed on a timeline</span>
                </summary>
                <p className="desk-about-sys-more">
                  Payments become nodes and edges you can replay day by day, so you see how the money moved through the
                  chain. That shape is easier to judge than a spreadsheet of raw rows. The subject account is marked;
                  Minimal and Full share the same model.
                </p>
              </details>
            </Reveal>
            <Reveal>
              <details className="desk-about-sys-row">
                <summary>
                  <span className="desk-about-sys-title">Design tokens</span>
                  <span className="desk-about-sys-skim">One source for light and dark, no one-off screens</span>
                </summary>
                <p className="desk-about-sys-more">
                  Colour, type, space, and radius live on `.desk-root`. Components consume those tokens so Inspect, the
                  case view, and Running stay one system when the theme flips.
                </p>
              </details>
            </Reveal>
          </div>
          <div className="desk-about-sys-side">
            <Reveal>
              <pre className="desk-about-code desk-about-sys-code">{`// live Claude → disk cache → prepared
const reading = await loadReading(caseId)
  .catch(() => null);
if (reading) return reading;
return preparedReading(caseRecord);`}</pre>
            </Reveal>
            <Reveal>
              <div className="desk-about-stack">
                {[
                  "Claude API",
                  "Claude Haiku",
                  "React",
                  "Next.js",
                  "TypeScript",
                  "Node",
                  "React Flow",
                  "Vercel",
                  "GitHub",
                  "IBM AML",
                  "Tailwind",
                ].map((label) => (
                  <span key={label} className="desk-about-stack-tag">
                    {label}
                  </span>
                ))}
              </div>
            </Reveal>
            <Reveal>
              <a
                href="https://github.com/flybylow/fraud"
                className="desk-about-gh"
                target="_blank"
                rel="noreferrer"
              >
                <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden>
                  <path
                    fill="currentColor"
                    d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"
                  />
                </svg>
                View on GitHub
              </a>
            </Reveal>
          </div>
        </div>
        <Reveal>
          <p className="desk-about-sys-next">
            <span className="desk-about-sys-next-label">Next</span>
            A real conductor is still open. LangGraph or the Claude Agent SDK could own assign, brief, and escalate.
          </p>
        </Reveal>
      </section>

      <section className="desk-about-section desk-about-learn">
        <Reveal>
          <div className="desk-about-learn-copy">
            <p className="desk-eyebrow">What I learned</p>
            <h2 className="desk-about-h2">Building with AI at lightspeed.</h2>
            <p className="desk-about-body">
              The biggest gain is speed: automation, and not getting stuck. You also learn fast. Every project pulls in
              new craft: domain, stack, and judgment you did not have at the start.
            </p>
          </div>
        </Reveal>
        <Reveal>
          <div className="desk-about-learn-cta">
            <p className="desk-about-cta-kicker">Visit the application</p>
            <a
              href={LIVE}
              className="desk-btn desk-btn-fill desk-about-cta-btn desk-about-cta-primary"
              target="_blank"
              rel="noreferrer"
            >
              fraudster.vercel.app
            </a>
          </div>
        </Reveal>
      </section>

      <section id="who" className="desk-about-section desk-about-section-band is-dots">
        <Reveal>
          <p className="desk-eyebrow">Who built this</p>
        </Reveal>
        <div className="desk-about-who desk-about-who-split">
          <Reveal>
            <div className="desk-about-who-mug">
              <div className="desk-about-who-photo">
                <Image
                  src="/about/ward.png"
                  alt="Ward De Muynck"
                  width={799}
                  height={787}
                  className="desk-about-who-img"
                />
              </div>
              <span className="desk-about-open">Open to work</span>
            </div>
          </Reveal>
          <div className="desk-about-who-copy">
            <Reveal>
              <p className="desk-about-name">Ward De Muynck</p>
            </Reveal>
            <Reveal>
              <p className="desk-about-body">
                Twenty years designing and shipping digital products for factories, AI platforms, and supply chains. I
                took Fraudster end to end, from the first idea to the running build.
              </p>
              <div className="desk-about-did">
                <span>Concept</span>
                <span>Product</span>
                <span>AI</span>
                <span>Design</span>
                <span>Front-end</span>
                <span>Graph</span>
              </div>
              <div className="desk-about-contact">
                <a
                  href="https://www.linkedin.com/in/warddem/"
                  className="desk-about-linkedin"
                  target="_blank"
                  rel="noreferrer"
                >
                  <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden>
                    <path
                      fill="currentColor"
                      d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.22.79 24 1.77 24h20.45c.98 0 1.78-.78 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"
                    />
                  </svg>
                  warddem
                </a>
                <Link href="/contact" className="desk-about-linkedin">
                  <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden>
                    <path
                      fill="currentColor"
                      d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z"
                    />
                  </svg>
                  Contact
                </Link>
              </div>
            </Reveal>
          </div>
        </div>

        <div className="desk-about-index">
          <Reveal>
            <p className="desk-about-index-label">Places</p>
            <ul className="desk-about-index-list">
              <li>
                <span className="desk-about-index-name">Tabulas</span>
                <span className="desk-about-index-blurb">Founder. Circular construction platform.</span>
                <span className="desk-about-index-when">Now</span>
              </li>
              <li>
                <span className="desk-about-index-name">Sweet Mustard</span>
                <span className="desk-about-index-blurb">UX Lead. Electrolux, healthcare, asset tracking.</span>
                <span className="desk-about-index-when">2021–2025</span>
              </li>
              <li>
                <span className="desk-about-index-name">Robovision</span>
                <span className="desk-about-index-blurb">UX Lead. AI/ML platform.</span>
                <span className="desk-about-index-when">2020</span>
              </li>
              <li>
                <span className="desk-about-index-name">Capgemini</span>
                <span className="desk-about-index-blurb">Senior UX. ArcelorMittal supply-chain planning.</span>
                <span className="desk-about-index-when">2017–2020</span>
              </li>
            </ul>
          </Reveal>
          <Reveal>
            <p className="desk-about-index-label">In the making</p>
            <ul className="desk-about-making">
              <li>
                <a
                  href="https://codeandclay.vercel.app/"
                  className="desk-about-making-link"
                  target="_blank"
                  rel="noreferrer"
                >
                  <Image
                    src="/about/making/code-and-clay.jpg"
                    alt=""
                    width={1024}
                    height={767}
                    className="desk-about-making-thumb"
                  />
                  <span className="desk-about-making-copy">
                    <span className="desk-about-index-name">
                      Code &amp; Clay
                      <span className="desk-about-index-go" aria-hidden>
                        ↗
                      </span>
                    </span>
                    <span className="desk-about-index-blurb">Glaze knowledge graph. Answers with sources.</span>
                  </span>
                </a>
              </li>
              <li>
                <a
                  href="https://humanmachine.art/projects/wild-cultures/"
                  className="desk-about-making-link"
                  target="_blank"
                  rel="noreferrer"
                >
                  <Image
                    src="/about/making/wild-cultures.jpg"
                    alt=""
                    width={860}
                    height={1146}
                    className="desk-about-making-thumb"
                  />
                  <span className="desk-about-making-copy">
                    <span className="desk-about-index-name">
                      Wild Cultures
                      <span className="desk-about-index-go" aria-hidden>
                        ↗
                      </span>
                    </span>
                    <span className="desk-about-index-blurb">
                      Clay extruder on a 3D printer. Microbes, microcontrollers and fire.
                    </span>
                  </span>
                </a>
              </li>
            </ul>
          </Reveal>
        </div>
      </section>

    </div>
  );
}
