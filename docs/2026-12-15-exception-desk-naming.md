# Exception desk naming (no conductor in the running app)

Decided 2026-12-15. Portfolio honesty: do not claim a LangGraph commander or conductor in the shipped desk.

## What ships

- **Exception desk:** most agents finish into Done; Inspect holds open cases that need a person.
- **Repeating twins:** open cases that share an IBM pattern (2+) sit together. Code: `repeatingPatternGroups()` in `lib/cases.ts` (renamed from the misleading `conductorGroups`).
- **About flow:** Case agents → Inspect → Your desk (many arrows in, one out). No “Commander” card.

## What does not ship (yet)

- No LangGraph dependency. No live commander that assigns cases or escalates by confidence.
- LangGraph remains a **documented orchestration choice** (see [2026-12-14-orchestration-langgraph.md](2026-12-14-orchestration-langgraph.md)), not wired. Next step may introduce a real conductor via LangGraph or the Claude Agent SDK; until then About and stack tags must not list LangGraph as if it runs.

## Naming

| Avoid in UI / About as if live | Use instead |
| --- | --- |
| Commander / conductor (running system) | Exception desk, Inspect, Repeating |
| LangGraph as a shipped stack tag | Mention only as chosen-not-wired, or omit |

Pattern groups are not a conductor. Night-shift already said that; the code rename matches.
