import type { Pattern } from "@/lib/cases";

function GuideMark() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path d="M8 13h16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M12.5 13V11a3.5 3.5 0 0 1 7 0v2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M9.5 22c2.2-2.8 4.3-4 6.5-4s4.3 1.2 6.5 4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M13.5 22 16 25.8 18.5 22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="22.8" cy="19" r="3" fill="none" stroke="currentColor" strokeWidth="1.75" />
      <path d="M20.6 17.2 18.2 14.8" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      <circle cx="22.8" cy="19" r="1.1" fill="#f97316" />
    </svg>
  );
}

function Mark({ pattern, guide }: { pattern?: Pattern; guide?: boolean }) {
  if (guide) return <GuideMark />;
  if (pattern === "FAN-OUT") {
    return (
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="2.9" fill="currentColor" />
        <path d="M18.4 14.2 22.6 9.6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M18.9 16H24.4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M18.4 17.8 22.6 22.4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M13.6 17.8 9.4 22.4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M13.1 16H7.6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M13.6 14.2 9.4 9.6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="23" cy="9.2" r="1.2" fill="#f97316" />
        <circle cx="24.8" cy="16" r="1.2" fill="#f97316" />
        <circle cx="23" cy="22.8" r="1.2" fill="#f97316" />
        <circle cx="9" cy="22.8" r="1.2" fill="#f97316" />
        <circle cx="7.2" cy="16" r="1.2" fill="#f97316" />
        <circle cx="9" cy="9.2" r="1.2" fill="#f97316" />
      </svg>
    );
  }
  if (pattern === "FAN-IN") {
    return (
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M6.8 7.4C10.2 10.2 12.8 13.2 14.8 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M6 16H14.8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M6.8 24.6C10.2 21.8 12.8 18.8 14.8 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <rect x="14.6" y="11.2" width="10.2" height="9.6" rx="2.2" fill="currentColor" />
        <circle cx="19.7" cy="16" r="1.35" fill="#f97316" />
      </svg>
    );
  }
  if (pattern === "CYCLE") {
    return (
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="8.4" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M24.4 15.2 21.6 11.6 27.2 11.6Z" fill="currentColor" />
        <circle cx="16" cy="7.6" r="1.55" fill="#f97316" />
      </svg>
    );
  }
  if (pattern === "GATHER-SCATTER") {
    return (
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M6.5 9.2C10 12 12.4 14.2 15 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M6.5 22.8C10 20 12.4 17.8 15 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="16" cy="16" r="2.2" fill="currentColor" />
        <path d="M17.2 16C20.4 11.2 22.8 8.8 25.6 7.6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M18.2 16H26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M17.2 16C20.4 20.8 22.8 23.2 25.6 24.4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="25.8" cy="7.4" r="1.25" fill="#f97316" />
        <circle cx="26.2" cy="16" r="1.25" fill="#f97316" />
        <circle cx="25.8" cy="24.6" r="1.25" fill="#f97316" />
      </svg>
    );
  }
  if (pattern === "SCATTER-GATHER") {
    return (
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="7" cy="16" r="2.1" fill="currentColor" />
        <path d="M9 16C12.2 16 13.4 9.2 16.4 9.2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M9 16C12.2 16 13.4 22.8 16.4 22.8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="16.4" cy="9.2" r="1.3" fill="#f97316" />
        <circle cx="16.4" cy="22.8" r="1.3" fill="#f97316" />
        <path d="M16.4 9.2C19.8 9.2 21.2 16 25 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M16.4 22.8C19.8 22.8 21.2 16 25 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="25.2" cy="16" r="2.1" fill="currentColor" />
      </svg>
    );
  }
  if (pattern === "STACK") {
    return (
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M9.2 9.2h13.6l-1.4 4.6H10.6z" fill="currentColor" />
        <path d="M8.2 15.4h15.6l-1.4 4.6H9.6z" fill="currentColor" />
        <path d="M7.2 21.6h17.6l-1.4 4.4H8.6z" fill="currentColor" />
        <circle cx="16" cy="11" r="1.15" fill="#f97316" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path d="M8 11h16M8 16h16M8 21h10" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function AgentAvatar({
  name,
  pattern,
  guide = false,
  size = 32,
}: {
  name: string;
  pattern?: Pattern;
  guide?: boolean;
  size?: number;
}) {
  return (
    <span
      data-agent={name}
      data-pattern={pattern ?? ""}
      style={{ width: size, height: size }}
      className="grid shrink-0 place-items-center overflow-hidden rounded-full border border-stone-800 bg-[#f6f3ee] p-0.5 text-stone-900 [&>svg]:h-full [&>svg]:w-full"
    >
      <Mark pattern={pattern} guide={guide} />
    </span>
  );
}
