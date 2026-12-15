import Link from "next/link";
import { Logo } from "@/components/logo";

/** Shared Fraudster wordmark used in the desk top nav. */
export function DeskBrand() {
  return (
    <Link href="/" className="desk-brand" aria-label="Fraudster">
      <Logo size={18} title="" className="desk-brand-mark" tone="current" />
      <span className="desk-wordmark">Fraudster</span>
    </Link>
  );
}
