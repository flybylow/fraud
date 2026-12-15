import type { Metadata } from "next";
import { ContactPage } from "@/components/contact-page";

export const metadata: Metadata = {
  title: "Contact · Fraudster",
  description: "Contact Ward De Muynck about Fraudster.",
};

export default function ContactRoute() {
  return <ContactPage />;
}
