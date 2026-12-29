"use client";

import { ErrorMessage } from "@/components/error-message";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <ErrorMessage onRetry={reset} />;
}
