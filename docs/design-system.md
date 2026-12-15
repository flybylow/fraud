# Design system

How the Fraudster interface looks and behaves. Start small and add a few lines when a pattern shows up twice. The Notion PRD stays the product spec. If an older note in `docs/` disagrees with this file about the interface, this file wins. The night-shift drawings and the Beginning cloud are on the screen. Crook names stay off the titles. The live desk (homepage + strip) follows the cream / mono / deep-clay direction. A hidden archive of that mock lives at `/branding` (noindex, not linked) for later branding tests.

## Voice

The product name is Fraudster. Say the real action in plain words: Report it, Clear, Return to the agent. A button does not repeat the line above it. Clear is the button. "Not suspicious." is the proposal line.

## Type and color

Tokens live on `.desk-root` in `app/desk.css`, with light and dark sets. Canvas is `#faf9f5` (dark `#1f1e1b`). Surface is a soft white wash (`rgba(255,255,255,.34)` light / `.06` dark) shared by the Inspect grid, Done list, and case cards — keep them the same, never a hard white panel. Ink is `#141413` (dark `#f5f3ee`). Body is `#3d3d3a`. Muted is `#6c6a64`. Hairlines are `#e5e1d7` in light; in dark use a light translucent edge (`rgba(245,243,238,.14)`) so borders still read on the canvas — never a near-canvas solid that vanishes. The only accent is deep clay `#b5533a` (dark `#cc8a6f`). Counts stay neutral. Graph chips use canvas / a dark panel fill, not clay-on-clay.

Newsreader is for the wordmark, task headline, and stat keys. Inter is the desk sans. JetBrains Mono is for agent text, eyebrows, status, and slot numbers — the data-record signature. Every number uses `tabular-nums`.

Radius: 6 / 10 / 12. Icon tokens are circles, 1px ink border, no fill, monochrome stroke. Flat: hairlines only, no drop shadows on the desk. Frame max-width 1180px; page padding 20·48·72 (mobile 16·20·64). Two columns 1fr / 250px with a 64px gap; below ~900px the stats column stacks above the list.

## Brand mark

The Lens mark is the site icon: a magnifying glass with one clay outlier. Ink is `#1c1917`, clay is `#9a3412`, cream is `#f6f3ee`. Source files live in `public/brand/` (mark, lockup, app-icon). The React `<Logo />` is in `components/logo.tsx`. App icons and favicons sit under `app/` as Next.js file conventions. Clear space is the clay dot diameter; mark minimum is 16 px. Usage notes: `docs/brand-logo.md`.

## Top bar

One shared component: `DeskTopNav` (plus `DeskBrand`), mounted once from `DeskShell` on every live page — home, case, Running, Done. Pages must not draw their own bar. `/branding` opts out on purpose.

Geometry: sticky top chrome (20px pad + 44px row). Nav frame is **1320px** (`DeskTopNav` / `--desk-nav-frame`); content frame is **1180px** (`desk-main` / `--desk-frame`); both use horizontal pad 48 / 20 on narrow — so the bar sits a bit wider than the page body while cream gutters stay on both sides (especially the right). Do not fold the top pad into the 44px height. No bottom border. Page scroll lives on `.desk-root` (the main viewport scrollbar); the header stays put. Left: Lens mark 18px + Fraudster in Newsreader 21px. Right tools sit as one group with a steady 28px gap — Inspect (serif 15px) + 26px round slots with the monochrome pattern icon (not agent numbers), then Running (n), then Done (n). The active section — Inspect, Running, or Done — uses the brand accent on its label (and on the count when it is Running or Done). Idle counts stay muted label + ink number. No wide void between Inspect and Running. A short +1 or −1 floats above Running/Done counts; the Running→Done drip only runs on `/running`. The theme toggle (sun/moon) sits at the far right of the top bar. The light admin wrench stays fixed at the bottom-right corner of the viewport. Theme persists in localStorage and retints the whole desk, including Running.

A fresh visit opens on Beginning — that is where the product explanation lives (serif premise + one short lead), not on the settled desk. Default start is the settled desk. Beginning is centered. The run takes about three and a half seconds. Start analyzing breaks into a big soft Running-style cloud, then gathers into Inspect, Running, and Done. Skip jumps to the settled desk. Opening a case pauses that run. No separate About page for the prototype; the info tip on Inspect keeps a quiet reminder of the premise.

## Dashboard

Home is Inspect. Page titles match the nav: **Inspect**, **Running**, **Done** in the same serif headline — not mono eyebrows, and not the product manifesto. A short muted lead under the title says what the page is for. The premise sentence stays on Beginning (and in the Inspect info tip). Nav to task uses 40px. Task row: title + tip, lead, then Pause / Restart. The agent list is one connected container (1px hairline, radius 12, surface fill) with no redundant “Agents to inspect” label above it. Optional mono column header. Rows are hairline dividers, padding 12·18, grid 40px / 1fr / 140px: round monochrome pattern token, mono 13px agent sentence, status with 6px accent dot + uppercase Review. Hover is a whisper of black wash.

Repeating pattern is a compact band inside the grid (warm surface wash): pill chip + a quieter serif italic name (11px, muted), then member rows on the same 40px / 1fr / 140px columns as the rest of the list so Review lines up under Status. A cluster needs 2+ open members.

Your statistics is the right column: mono eyebrow, serif keys Caught (n) / Missed (n) with underline on hover only, sans descriptions. Empty desk centers on the guide like Beginning.

Running is a quiet center page. The title is one line — Running agents: with the live count — then a short line: they keep working on their own; if an agent thinks the activity is fraudulent the case shows up on the dashboard, otherwise it is archived in Done. Dashboard and Done are links. The page uses the desk canvas token in both themes. The words sit on a soft radial wash of that same canvas (not a hard white card), so the cloud still shows through in light and dark. A denser particle cloud drifts around that text, with small agent chips mixed in. Small focus marks ride real particles in the cloud — pattern drawing with the tag centered under it, no name and no card chrome — sometimes one, sometimes a short row, just outside the traced speck. An orange ring on that speck shows which agent is tagged. The tags name the work — inspecting a cycle, tracing a fan-out, archiving a clear. There are no decisions on this page. Reduced motion keeps the cloud still and holds one focus card.

Done uses the same page-title pattern as Inspect (serif **Done** + short lead), then a table of rows: agent, decision, explanation, what you filed, status, and Undo. Those six headers are left-aligned with the cells under them. About a dozen rows are attempts an agent already finished. They are not all the same: some are SAR filed, some cleared, some returned, and a few are caught or missed, so each filter has rows. The whole row opens the case. Those rows have no Undo. Status is Caught, Missed, or a dash, in the same quiet type as what was filed. Hover darkens the row border. One filter sits above the rows: All, SAR filed, Cleared, Returned, Caught, Missed. The selected filter is orange. The Caught and Missed links select that same filter. Under the rows, one line says how many more settled on their own.

## Case

Same desk tokens as home — one continuous cream plane, not a boxed graph beside heavy white cards. Left inspector (~360px) floats on canvas; graph shares the surface to the right; timeline along the bottom. Case is the only route that widens the page frame (`--desk-case-frame` 1560, left edge still aligned with the 1180 home column) so the graph keeps room, especially in Full.

No back control on the case — Escape / the top bar still leave. Previous / Next are chevron arrows on the agent-name row, right-aligned with the serif title (Agent 04). Both arrow slots always keep their place; empty side stays invisible. After Clear or Report it, Next (then Previous) pulses in accent. Row: 28px PatternToken + name, then Detected + pattern in mono 13 + info tip. Summary and recommendation are `desk-card`: surface + 1px hairline, radius 12, pad 20, no shadow. Recommendation eyebrow mono; Claude Live spark in soft accent; Claude API cache is muted text with no mark when a saved reply is shown. Loading is a quiet pulse (“Claude is reading the case…”) — not a hard throb. When the reading lands, finding + reason + actions ease in with a short stagger (`desk-rec-body`). Finding uses a 6px accent dot. Primary commit is ink fill (Report it / Clear when recommended); alternate is outline; Return is ghost. Accent is never a button fill.

Graph is unframed — no grey panel, no border, no fill behind it. Only a scoped low-contrast CSS dot-grid in the graph region (screen-space, not zoom-scaled), soft-faded in over ~44px at the sidebar seam. Nodes are surface + hairline, radius 10. Subject account gets a Subject pill (accent) above the node plus a soft accent ring. Edges are 1px ink at ~35% opacity (accent when lit/current). Edge labels sit centered on the wire on a surface chip (amount + muted date) — on the line, not floating above it. `GraphZoom` is the quiet plus/minus. Minimal / Full sits in a soft hairline pill (surface wash); selected is ink text, idle is muted, no ink fill. Timeline is `CaseTimeline`: a 22px hairline play/pause icon at the start (same quiet control language as `GraphZoom`), then a compact rail — 5px dots on a hairline track, accent progress + current dot. Date labels sit under the rail in mono 9.5 muted-soft (not a tall second band above).

On a narrow window the case stacks with a short note that the graph needs room. Full puts the API dataset beside the drawing. Planted outcomes use accent type.

## Repeating patterns

The same shape is a box inside Agents to inspect. There is no separate page for it. The live cases are one cycle, two fan-outs, one fan-in, one gather-scatter, one scatter-gather, and one stack. The two fan-outs are the group: one account paying many others. One says it is not suspicious. One wants a suspicious activity report. Scatter-gather and stack stay individual cards. Their titles stay an agent number and a plain sentence. A scatter-gather graph is one account, then the accounts it paid, then the account those payments meet in. A stack graph is separate pairs, one under the next.

## Avatar

The guide on Beginning is a hat, a coat, and one glass, with the orange dot in the lens. A case agent does not use that drawing. Each pattern has one ink drawing, and every agent of that pattern uses it. Fan-out is a centered hub with many arms handing something out. Fan-in is lines drawn into one bag. A cycle is a closed ring with the arrow chasing the orange bag, so it does not read as a letter. Gather-scatter comes in, then sprays out. Scatter-gather splits, then meets. A stack is three coats. The repeating-pattern title does not use that drawing. The two agents inside it do. The title stays the agent number. Presets is a light gear, not an agent. `data-agent` holds the name. `data-pattern` holds the pattern.
