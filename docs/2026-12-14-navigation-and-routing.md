# Navigation and routing

Decided 2026-12-14, after the first working pass put the agent list, the graph, and the proposal on one screen. The left list took about a third of the width and the detail had nowhere to breathe.

Two views, one persistent frame. The dashboard leads with the count that needs a person; the density strip is fleet-at-a-glance; the replay clock and the decided split sit under it. The detail is one agent: the graph gets the width, the proposal is a card docked to the side with its actions. No left list in the detail.

The top strip is the spine and the switcher. Needs-you items are clickable, arrow keys step through the flagged set, and a decision auto-advances to the next one. Return to the dashboard is the overview or Escape. A dropdown was rejected because it hides fleet state. The left list was dropped because it has no place on a canvas.

Routing. The dashboard is the root path, a detail is /case/[id] keyed on the case, not the agent number. A shared layout holds the strip so it persists across routes. The route param is the source of truth for the focused agent, so browser back and forward work and the URL is shareable.

Canvas-forward. The strip becomes the HUD, the detail becomes a zoom to the agent's subgraph, the proposal becomes a card anchored to the node, and /case/[id] becomes the camera target. The left list was the one piece that would not have ported, which is why it goes now.
