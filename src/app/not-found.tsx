import type { Metadata } from "next";
import Link from "next/link";
import { notFoundCopy } from "@/content/copy";

export const metadata: Metadata = { title: notFoundCopy.title };

/** Fills the screen in the header's green, so it cannot be mistaken for a normal page. */
export default function NotFound() {
  return (
    <div data-lost className="page flex flex-col items-center py-10 text-center text-oat [--focus:var(--color-oat)]">
      <p aria-hidden="true" className="text-[clamp(7.5rem,24vw,15rem)] leading-none font-semibold text-connect">
        404
      </p>
      <h1 className="mt-4 text-4xl">{notFoundCopy.heading}</h1>
      <p className="mt-3 text-lg text-forest-soft">{notFoundCopy.text}</p>
      <div className="mt-8 flex w-full max-w-sm flex-col gap-3 sm:w-auto sm:max-w-none sm:flex-row">
        <Link href="/" className="button-solid bg-oat text-forest hover:bg-forest-soft active:bg-forest-soft">
          {notFoundCopy.home}
        </Link>
        <Link href="/problems" className="button-line border-forest-soft text-oat hover:border-oat hover:bg-oat/10 active:bg-oat/20">
          {notFoundCopy.search}
        </Link>
      </div>
    </div>
  );
}
