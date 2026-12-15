# Stack and interface

Decisions from 2026-12-14, after the first pass on the [BRD](https://app.notion.com/p/4369229a2a2381d8a90dd1a74deee890). Nothing is scaffolded yet.

## Stack

TypeScript from the first file. Next.js (React) with Node route handlers in one app: the UI, the live Claude call, and the audit log. A separate Express server is extra process and CORS for a demo that should start with one command.

Plain JavaScript was considered and rejected. TypeScript is easier to keep straight once the case, agent, and graph types show up, and it is still a designer-shipped prototype rather than an engineering sample.

The PRD now starts smaller than a precomputed fleet of 100. The original v1 sketch was two Claude sub-agents plus one LangGraph commander. As of 2026-12-15 the desk ships without that commander wired; see [2026-12-15-exception-desk-naming.md](2026-12-15-exception-desk-naming.md). The data is a slice of HI-Small, described in [2026-12-14-ibm-aml-data.md](2026-12-14-ibm-aml-data.md). Scaling the live fleet is later.

## Graph view

The relationship graph gets its own view. A short chain can sit on the exception card so the case is readable in seconds. The graph view is where the “why” is actually inspected.

That view is 2D for now, a node-edge graph (the React Flow family). A short chain of 5 to 9 hops reads faster flat than in depth. 3D, through the react-three-fiber family, is reserved for the later spatial fleet, not the per-case view. Pick the specific package when the view is built.

## Spatial layer, later

The fleet itself should become a spatial interface: Three.js, with shaders on top. That waits. It is the same bucket as the endless canvas, voice briefing, full-fleet live Claude, and a real graph database.

Until then the fleet overview stays a calm, state-coded surface: most agents settled, a few needing a person. Rendering 100 equal cards would recreate the overwhelm the prototype is arguing against.

## What “done” still means

A viewer grasps one person and many agents without overwhelm. One exception is understandable in about 15 seconds. The graph makes the decision verifiable. One decision runs live on Claude. The domain stays on the card. The invention stays in the interaction.

Do not scaffold until that loop is the thing being built. Dataset clustering follows once the fleet and the graph view are the screens we mean.
