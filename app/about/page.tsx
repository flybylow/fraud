import type { Metadata } from "next";
import { AboutPage } from "@/components/about-page";

export const metadata: Metadata = {
  title: "About · Fraudster",
  description:
    "Case study for Fraudster, a console to supervise a fleet of AI agents that detect fraud.",
};

export default function AboutRoute() {
  return <AboutPage />;
}
