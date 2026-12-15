import { Inter, JetBrains_Mono } from "next/font/google";
import type { Metadata } from "next";
import "./branding.css";

const inter = Inter({
  variable: "--font-brand-sans",
  subsets: ["latin"],
});

const mono = JetBrains_Mono({
  variable: "--font-brand-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Fraudster — Branding sandbox",
  description: "Hidden UI direction archive. Not linked from the live desk.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function BrandingLayout({ children }: LayoutProps<"/branding">) {
  return <div className={`${inter.variable} ${mono.variable} h-full`}>{children}</div>;
}
