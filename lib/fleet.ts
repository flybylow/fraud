import { realCases, type RealCase } from "@/lib/cases";

export type AgentState = "needs-you" | "running" | "done";

export type Agent = {
  id: string;
  name: string;
  state: AgentState;
  pattern: string;
  live: boolean;
  blurb: string;
};

const PATTERNS = [
  "CYCLE",
  "FAN-OUT",
  "FAN-IN",
  "GATHER-SCATTER",
  "STACK",
  "BIPARTITE",
  "SCATTER-GATHER",
  "RANDOM",
];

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

const preset: Agent[] = [
  liveAgent(realCases[0], 0),
  liveAgent(realCases[1], 1),
  liveAgent(realCases[2], 2),
  liveAgent(realCases[3], 3),
  liveAgent(realCases[4], 4),
  {
    id: "pre-06",
    name: "Agent 06",
    state: "running",
    pattern: "FAN-IN",
    live: false,
    blurb: "Still working.",
  },
];

const rest: Agent[] = Array.from({ length: 94 }, (_, index) => {
  const n = index + 7;
  const pattern = PATTERNS[n % PATTERNS.length];
  const running = n % 17 === 0;
  return {
    id: `pre-${String(n).padStart(2, "0")}`,
    name: `Agent ${String(n).padStart(2, "0")}`,
    state: running ? "running" : "done",
    pattern,
    live: false,
    blurb: running
      ? "Still reading the stream. Pre-generated."
      : "Cleared on its own. Pre-generated.",
  };
});

export const fleet: Agent[] = [...preset, ...rest];

export const inspectable = fleet.filter((agent) => agent.live);

export function agentById(id: string) {
  return fleet.find((agent) => agent.id === id);
}
