"use client";

import { ErrorMessage } from "@/components/error-message";
import { errorCopy } from "@/content/copy";
import "./globals.css";

/** Replaces the whole page, including the main layout, when that layout fails. */
export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <html lang="en-IN">
      <body className="font-sans">
        <title>{errorCopy.title}</title>
        <main>
          <ErrorMessage onRetry={reset} />
        </main>
      </body>
    </html>
  );
}
