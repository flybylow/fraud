import type { Pattern } from "@/lib/cases";

function GuideMark() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path d="M7.5 13.2h17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M12 13.2V11a4 4 0 0 1 8 0v2.2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M9 22.2c2.4-3 4.6-4.4 7-4.4s4.6 1.4 7 4.4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M13.2 22.2 16 26.4l2.8-4.2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="23.4" cy="19.2" r="3.15" fill="none" stroke="currentColor" strokeWidth="1.75" />
      <path d="M21 17.2 18.2 14.6" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      <circle cx="23.4" cy="19.2" r="1.15" fill="#9a3412" />
    </svg>
  );
}

function Mark({ pattern, guide }: { pattern?: Pattern; guide?: boolean }) {
  if (guide) return <GuideMark />;
  if (pattern === "FAN-OUT") {
    return (
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="11" cy="16" r="4.2" fill="currentColor" />
        <path d="M14.5 13.2C19 8.5 23.5 6.2 27 6.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M15.2 15C20.5 13.2 24 13.2 28 14.2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M14.5 18.8C19 23.5 23.5 25.8 27 25.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="27" cy="6.6" r="1.35" fill="#9a3412" />
        <circle cx="28" cy="14.2" r="1.35" fill="#9a3412" />
        <circle cx="27" cy="25.4" r="1.35" fill="#9a3412" />
      </svg>
    );
  }
  if (pattern === "FAN-IN") {
    return (
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M5 7.5C12 11 16 14 21 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M5 16H21" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M5 24.5C12 21 16 18 21 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <rect x="20.5" y="11" width="7" height="10" rx="2" fill="currentColor" />
        <circle cx="24" cy="16" r="1.35" fill="#9a3412" />
      </svg>
    );
  }
  if (pattern === "CYCLE") {
    return (
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M22.5 9.5a8 8 0 1 0 1.2 11.2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M23.6 20.6 18.8 19.2l2.6-4.2z" fill="currentColor" />
        <circle cx="23.2" cy="10.2" r="1.5" fill="#9a3412" />
      </svg>
    );
  }
  if (pattern === "GATHER-SCATTER") {
    return (
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M5 9.5C9 12 11.5 14 14 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M5 22.5C9 20 11.5 18 14 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="15" cy="16" r="2.1" fill="currentColor" />
        <path d="M17 16C21 10.5 24 8 27.5 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M17 16H28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M17 16C21 21.5 24 24 27.5 25" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="27.4" cy="7.1" r="1.25" fill="#9a3412" />
        <circle cx="28" cy="16" r="1.25" fill="#9a3412" />
        <circle cx="27.4" cy="24.9" r="1.25" fill="#9a3412" />
      </svg>
    );
  }
  if (pattern === "SCATTER-GATHER") {
    return (
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="5.5" cy="16" r="2" fill="currentColor" />
        <path d="M7.5 16C11 16 12 8.5 16 8.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M7.5 16C11 16 12 23.5 16 23.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="16" cy="8.5" r="1.35" fill="#9a3412" />
        <circle cx="16" cy="23.5" r="1.35" fill="#9a3412" />
        <path d="M16 8.5C20 8.5 21 16 26.5 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M16 23.5C20 23.5 21 16 26.5 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="26.5" cy="16" r="2" fill="currentColor" />
      </svg>
    );
  }
  if (pattern === "STACK") {
    return (
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M8 9.5h16l-1.6 5.2H9.6z" fill="currentColor" />
        <path d="M7 16.2h18l-1.6 5.2H8.6z" fill="currentColor" />
        <path d="M6 22.8h20l-1.6 5H7.6z" fill="currentColor" />
        <circle cx="16" cy="11.2" r="1.15" fill="#9a3412" />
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
      className="grid shrink-0 place-items-center overflow-hidden rounded-full border border-stone-800 bg-[#f6f3ee] p-0.5 text-stone-900"
    >
      <Mark pattern={pattern} guide={guide} />
    </span>
  );
}
