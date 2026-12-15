"use client";

import { useEffect, useState } from "react";

/** Built on the client so the HTML has no plaintext mailto for scrapers. */
export function ContactEmail() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  const user = ["w", "ard", "dem"].join("");
  const host = ["g", "mail", ".", "com"].join("");
  const address = `${user}@${host}`;

  if (!ready) {
    return (
      <button type="button" className="desk-contact-link" disabled>
        Email
      </button>
    );
  }

  return (
    <a href={`mailto:${address}`} className="desk-contact-link">
      {address}
    </a>
  );
}
