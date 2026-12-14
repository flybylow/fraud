# Docs index

## Conventions

- [BASE.md](BASE.md) — where notes go, how they are named, and how they stay in sync with the Notion PRD.
- [design-system.md](design-system.md) — the living interface: type, color, the top bar, the case page. Grow it as the app grows.

## Decisions

- [2026-12-14-problem-and-domain.md](2026-12-14-problem-and-domain.md) — The overwhelm problem, and why AML is the domain.
- [2026-12-14-stack-and-interface.md](2026-12-14-stack-and-interface.md) — TypeScript from the start, a dedicated 2D graph view (3D later, for the fleet), spatial Three.js later. No app scaffold yet.
- [2026-12-14-ibm-aml-data.md](2026-12-14-ibm-aml-data.md) — Chronological HI-Small copy, two case fixtures, and SPARQL traces without Neo4j.
- [2026-12-14-orchestration-langgraph.md](2026-12-14-orchestration-langgraph.md) — LangGraph commander with Claude as the model, chosen over the Claude Agent SDK.
- [2026-12-14-success-metric.md](2026-12-14-success-metric.md) — Catch rate on planted wrong decisions leads; speed follows.
- [2026-12-14-navigation-and-routing.md](2026-12-14-navigation-and-routing.md) — Dashboard and detail, the strip as spine, /case/[id] routing, left list dropped.
- [2026-12-14-agent-identity.md](2026-12-14-agent-identity.md) — Identify by the case, not a persona (proposed).
- [2026-12-14-naming.md](2026-12-14-naming.md) — Muster, after Sentinel was dropped for collisions.
- [2026-12-14-night-shift.md](2026-12-14-night-shift.md) — Chief, squad, and crooks as the skin. Silhouettes encode the pattern. Not on the screen yet.
- [2026-12-14-positioning.md](2026-12-14-positioning.md) — Lead with graph-as-explanation and catch rate; no novelty overclaim.
- [2026-12-14-implementation-plan.md](2026-12-14-implementation-plan.md) — Build order: replay clock, then catch rate with the graph highlight; redirect later; batching deferred.
- [2026-12-14-competitive-neo4j.md](2026-12-14-competitive-neo4j.md) — What to borrow from Neo4j's fraud story, filtered; data licensing.
