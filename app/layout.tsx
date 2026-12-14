import { Suspense } from "react";
import type { Metadata } from "next";
import { Geist, Newsreader } from "next/font/google";
import { FleetStrip } from "@/components/fleet-strip";
import { IntroSwarm } from "@/components/intro-swarm";
import { Snackbar } from "@/components/snackbar";
import { SupervisionProvider } from "@/components/supervision";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const newsreader = Newsreader({
  variable: "--font-news",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Fraudster",
  description: "Supervise a fleet of agents by the shape of the case, not the log.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geist.variable} ${newsreader.variable} h-full antialiased`}>
      <body className="h-dvh overflow-hidden bg-[#f6f3ee] text-stone-900">
        <SupervisionProvider>
          <IntroSwarm />
          <div className="relative z-10 flex h-full flex-col bg-transparent">
            <Suspense fallback={<header className="h-[69px] shrink-0 border-b border-stone-200/80" />}>
              <FleetStrip />
            </Suspense>
            <div className="min-h-0 flex-1">{children}</div>
            <Snackbar />
          </div>
        </SupervisionProvider>
      </body>
    </html>
  );
}
