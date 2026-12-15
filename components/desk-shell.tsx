"use client";

import { Suspense, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { FleetStrip } from "@/components/fleet-strip";
import { IntroSwarm } from "@/components/intro-swarm";
import { Snackbar } from "@/components/snackbar";
import { ThemeProvider } from "@/components/theme";

/** Desk chrome for the live app. Branding sandbox routes opt out. */
export function DeskShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname.startsWith("/branding")) {
    return <div className="h-full min-h-0 overflow-auto">{children}</div>;
  }

  return (
    <ThemeProvider>
      <IntroSwarm />
      <div className="desk-shell">
        <Suspense fallback={<header className="desk-nav shrink-0" style={{ height: 64 }} />}>
          <FleetStrip />
        </Suspense>
        <div className="desk-main">{children}</div>
        <Snackbar />
      </div>
    </ThemeProvider>
  );
}
