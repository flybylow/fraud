import Link from "next/link";
import { DeskBrand } from "@/components/desk-brand";

export function ContactPage() {
  return (
    <div className="desk-about desk-contact">
      <header className="desk-about-bar">
        <div className="desk-about-brand-block">
          <DeskBrand />
          <p className="desk-eyebrow desk-about-bar-label">Contact</p>
        </div>
        <Link href="/about" className="desk-contact-back">
          Case study
        </Link>
      </header>

      <section className="desk-contact-body">
        <h1 className="desk-about-h2">Get in touch</h1>
        <p className="desk-about-body">
          Reach me by email or LinkedIn. Happy to talk about Fraudster, design systems, or human and AI work.
        </p>
        <div className="desk-contact-links">
          <a href="mailto:warddem@gmail.com" className="desk-contact-link">
            warddem@gmail.com
          </a>
          <a
            href="https://www.linkedin.com/in/warddem/"
            className="desk-contact-link desk-contact-linkedin"
            target="_blank"
            rel="noreferrer"
          >
            <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden>
              <path
                fill="currentColor"
                d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.22.79 24 1.77 24h20.45c.98 0 1.78-.78 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"
              />
            </svg>
            warddem
          </a>
        </div>
      </section>
    </div>
  );
}
