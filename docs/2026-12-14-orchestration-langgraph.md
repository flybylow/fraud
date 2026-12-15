# Orchestration: LangGraph commander (choice, not wired)

Decided 2026-12-14 as the preferred HITL orchestration. **Status 2026-12-15: not in the running app.** No LangGraph package, no commander graph. See [2026-12-15-exception-desk-naming.md](2026-12-15-exception-desk-naming.md).

## The choice (still valid as a next step)

The commander that would assign cases, collect results, and hold human-in-the-loop is a LangGraph supervisor. Claude is the reasoning model inside every agent.

Human-in-the-loop is the product, not a feature. LangGraph's durable interrupt and checkpoint fit a worked queue: the graph pauses at a high-impact decision and resumes when the supervisor acts, even later across sessions.

The Claude Agent SDK was the alternative, and the stronger surface signal for an Anthropic application: build on Anthropic's own stack, one less dependency, subagents and hooks native. It was not chosen because its pause lives inline through a callback during a live run, which suits live tool-approval more than a queue a person returns to.

The choice is defensible because it is a judgment, not a loyalty test: pick the best human-in-the-loop primitive and keep Claude as the model throughout. Using a non-Anthropic tool with a clear reason reads as judgment; using one without a reason would not.

Pivot: considered the Claude Agent SDK on 2026-12-14, concluded LangGraph the same day.

## What the desk does instead today

Session-backed Inspect / Done, fleet simulation, and `repeatingPatternGroups()` for IBM-labelled twins. About tells that story. Do not reintroduce “commander” in the UI until a real one exists.
