import type { Pattern } from "@/lib/cases";

export function PatternIcon({ pattern }: { pattern: Pattern }) {
  if (pattern === "CYCLE") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden>
        <path d="M7 12a5 5 0 0 1 8.5-3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M17 12a5 5 0 0 1-8.5 3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M15 6.5 16.2 9.2 13.4 8.4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (pattern === "FAN-OUT") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden>
        <circle cx="12" cy="12" r="1.6" fill="currentColor" />
        <path
          d="M13.4 10.6 17 7M14 12h4.2M13.4 13.4 17 17M10.6 13.4 7 17M10 12H5.8M10.6 10.6 7 7"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (pattern === "FAN-IN") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden>
        <path d="M5 7c2.4 2 4.4 4 6 5M5 12h6M5 17c2.4-2 4.4-4 6-5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        <rect x="11.2" y="9" width="7.2" height="6" rx="1.4" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    );
  }
  if (pattern === "GATHER-SCATTER") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden>
        <path
          d="M5 8c3 2 5 4 6 4s3-2 6-4M5 16c3-2 5-4 6-4s3 2 6 4"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (pattern === "SCATTER-GATHER") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden>
        <path
          d="M5 12c3-3.5 5-3.5 7-3.5S15 8.5 19 12M5 12c3 3.5 5 3.5 7 3.5S15 15.5 19 12"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M6 9h12M5 12h14M4 15h16" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

/** Round monochrome pattern token — 1px ink border, no fill. */
export function PatternToken({
  pattern,
  size = "md",
  className,
}: {
  pattern: Pattern;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const sizeClass = size === "sm" ? "is-sm" : size === "lg" ? "is-lg" : "";
  return (
    <span className={`desk-token ${sizeClass} ${className ?? ""}`.trim()} aria-hidden>
      <PatternIcon pattern={pattern} />
    </span>
  );
}
