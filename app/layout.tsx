import type { Metadata } from "next";
import { Geist, Inter, JetBrains_Mono, Newsreader } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { DeskShell } from "@/components/desk-shell";
import { SupervisionProvider } from "@/components/supervision";
import "./globals.css";
import "./desk.css";

const geist = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-brand-sans",
  subsets: ["latin"],
});

const mono = JetBrains_Mono({
  variable: "--font-brand-mono",
  subsets: ["latin"],
});

const newsreader = Newsreader({
  variable: "--font-news",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://fraudster.vercel.app"),
  title: "Fraudster",
  description: "Supervise a fleet of agents by the shape of the case, not the log.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${inter.variable} ${mono.variable} ${newsreader.variable} h-full antialiased`}
    >
      <body className="h-dvh overflow-hidden bg-[#1f1e1b] text-[#f5f3ee]">
        <SupervisionProvider>
          <DeskShell>{children}</DeskShell>
        </SupervisionProvider>
        <Analytics />
      </body>
    </html>
  );
}
