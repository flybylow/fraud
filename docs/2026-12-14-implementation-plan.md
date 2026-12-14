# Implementation plan

Decided 2026-12-14, from the running prototype. The UI, the /case/[id] routing, and the two case fixtures (cycle, fan-out) are built. The proposals are static.

Build in this order.

Replay clock first. Stream the two cases' transactions, with the surrounding traffic, on the timestamp clock, with a speed control from 1x to 10x. Agents move from working to inspect or done over time, so the queue pressure is real: at speed, several cases need a person at once, which is the pressure the whole interface claims it can absorb. Do not rank urgency by the raw amount across currencies; a rupee hop is not larger than a dollar hop.

Catch rate next, with the graph highlight folded in. Plant one or two confidently-wrong decisions, judged against the dataset labels, and keep a running tally of caught against waved through. The catch only counts if it is possible: clicking the one-line finding highlights that exact loop in the 2D graph, so the wrong call is visible on the screen rather than guessed. The metric and the evidence ship together, or the metric is noise.

Live redirect later. This is the single live Claude call. A redirect ("check the 2023 transfers too") sends the agent back through a Next route handler, returns a changed decision and evidence, and writes the original and the revision to an audit log. Only the redirect is live; the rest stay pre-generated, so a flaky network never sinks the demo.

Batching is deferred. Grouping cases by pattern to clear them in bulk is the eventual payoff for a hundred agents, but it is too early: there are two cases. Revisit once there are more, to see how the grouping actually behaves before designing it.

Start with the replay clock and the catch rate. They are the smallest change that gives a real story and a number to show, and both run on the data already on disk with no live calls.
