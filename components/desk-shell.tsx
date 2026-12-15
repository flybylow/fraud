"use client";

import { Suspense, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { DeskTopNav } from "@/components/desk-top-nav";
import { IntroSwarm } from "@/components/intro-swarm";
import { Snackbar } from "@/components/snackbar";
import { ThemeProvider } from "@/components/theme";

/** Desk chrome for the live app. Branding sandbox and About opt out of the fleet nav. */
export function DeskShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname.startsWith("/branding")) {
    return <div className="h-full min-h-0 overflow-auto">{children}</div>;
  }

  // Case study and contact stay cream / light, no Inspect·Running·Done strip or theme toggle.
  if (pathname.startsWith("/about") || pathname.startsWith("/contact")) {
    return (
      <div className="desk-root desk-about-root flex h-full min-h-0 flex-col" data-theme="light">
        <div className="desk-shell">
          <div className="desk-main">{children}</div>
        </div>
      </div>
    );
  }

  const onCase = pathname.startsWith("/case/");

  return (
    <ThemeProvider>
      <IntroSwarm />
      <div className="desk-shell">
        <Suspense fallback={<div className="desk-nav-bar" aria-hidden><header className="desk-nav" /></div>}>
          <DeskTopNav />
        </Suspense>
        <div className={`desk-main${onCase ? " is-case" : ""}`}>{children}</div>
        <Snackbar />
      </div>
    </ThemeProvider>
  );
}
