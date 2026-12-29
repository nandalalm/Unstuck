"use client";

import { useLinkStatus } from "next/link";

/**
 * Put inside a Link. If the next page is not ready within a moment, an outline of it with its
 * name appears at once, so a tap on a slow connection never looks ignored.
 */
export function Opening({ title }: { title: string }) {
  const { pending } = useLinkStatus();
  if (!pending) return null;

  return (
    <span aria-hidden="true" data-opening className="opening pointer-events-none fixed inset-0 z-10 block cursor-progress bg-oat text-ink">
      <span className="page block pt-18 lg:pt-28">
        <span className="block text-left text-4xl font-semibold tracking-tight">{title}</span>
        <span className="mt-5 block h-5 max-w-lg rounded-xl bg-line" />
        <span className="mt-2 block h-5 max-w-sm rounded-xl bg-line" />
        <span className="mt-8 block h-44 rounded-xl bg-line" />
        <span className="mt-8 block h-24 border-y border-line" />
        <span className="block h-24 border-b border-line" />
      </span>
    </span>
  );
}
