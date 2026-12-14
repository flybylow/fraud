import { UserRound } from "lucide-react";

export function AgentAvatar({ name, size = 32 }: { name: string; size?: number }) {
  return (
    <span
      data-agent={name}
      style={{ width: size, height: size }}
      className="grid shrink-0 place-items-center rounded-full bg-stone-800 text-[#f6f3ee]"
    >
      <UserRound size={Math.round(size * 0.55)} strokeWidth={1.75} aria-hidden="true" />
    </span>
  );
}
