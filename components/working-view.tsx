import { AgentAvatar } from "@/components/agent-avatar";
import type { Agent } from "@/lib/fleet";

export function WorkingView({ agent }: { agent: Agent }) {
  return (
    <div className="h-full overflow-auto px-5 py-6">
      <article className="max-w-xl rounded-md border border-stone-200 bg-white px-3 py-3">
        <span className="flex items-center gap-2">
          <AgentAvatar name={agent.name} pattern={agent.pattern} size={28} />
          <span className="text-[11px] tracking-[0.14em] text-stone-500 uppercase">{agent.name}</span>
        </span>
        <p className="mt-2 font-serif text-lg leading-snug text-stone-900">Still running.</p>
        <p className="mt-1 text-sm text-stone-600">Nothing to inspect yet.</p>
      </article>
    </div>
  );
}
