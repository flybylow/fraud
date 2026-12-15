"use client";

import Link from "next/link";
import { Logo } from "@/components/logo";
import { useTheme } from "@/components/theme";

export default function NotFound() {
  const { theme } = useTheme();
  const dark = theme === "dark";

  return (
    <div className="desk-page desk-not-found">
      <div className="desk-not-found-inner">
        {dark ? (
          <span className="desk-not-found-mark" aria-hidden>
            <Logo variant="mark" size={48} tone="dark" title="" />
          </span>
        ) : (
          <span className="desk-opening-mark" aria-hidden>
            <Logo variant="mark" size={36} tone="light" title="" />
          </span>
        )}
        <h1 className="desk-headline">This page is not on the desk.</h1>
        <p className="desk-page-lead">The cases are on the home page.</p>
        <Link href="/" className="desk-not-found-link">
          Back to the desk
        </Link>
      </div>
    </div>
  );
}
