import { realCases, settledCases, type RealCase } from "@/lib/cases";

export type AgentState = "needs-you" | "running" | "done";

export type Agent = {
  id: string;
  name: string;
  state: AgentState;
  pattern: string;
  live: boolean;
  blurb: string;
};

/** The desk is built for this many agents. Only the live cases can be opened. */
export const FLEET_TOTAL = 240_000;

/** Still running once the fleet has settled. */
export const STILL_RUNNING = 14_000;

const ARRIVE_AT = [0.16, 0.32, 0.48, 0.64, 0.8];

function liveAgent(item: RealCase, index: number): Agent {
  return {
    id: item.id,
    name: `Agent ${String(index + 1).padStart(2, "0")}`,
    state: "needs-you",
    pattern: item.pattern,
    live: true,
    blurb: item.headline,
  };
}

export const fleet: Agent[] = [
  liveAgent(realCases[0], 0),
  liveAgent(realCases[1], 1),
  liveAgent(realCases[2], 2),
  liveAgent(realCases[3], 3),
  liveAgent(realCases[4], 4),
];

export const inspectable = fleet.filter((agent) => agent.live);

export const settledAgents: Agent[] = settledCases.map((item, index) => ({
  id: item.id,
  name: `Agent ${String(index + 6).padStart(2, "0")}`,
  state: "done",
  pattern: item.pattern,
  live: false,
  blurb: item.headline,
}));

export function namedAgent(id: string) {
  return inspectable.find((agent) => agent.id === id) ?? settledAgents.find((agent) => agent.id === id);
}

export function agentById(id: string) {
  return fleet.find((agent) => agent.id === id);
}

export function formatCount(value: number) {
  return value.toLocaleString("en-US");
}

export function arrivedAgents(progress: number) {
  const clamped = Math.min(1, Math.max(0, progress));
  return inspectable.filter((_, index) => clamped >= (ARRIVE_AT[index] ?? 1));
}

export function fleetSnapshot(progress: number, acted: Record<string, unknown>) {
  const clamped = Math.min(1, Math.max(0, progress));
  const running = FLEET_TOTAL - Math.round((FLEET_TOTAL - STILL_RUNNING) * clamped);
  const waiting = arrivedAgents(clamped).filter((agent) => !acted[agent.id]);
  const done = FLEET_TOTAL - running - waiting.length;
  return { running, done, waiting };
}
