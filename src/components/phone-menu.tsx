"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { siteCopy } from "@/content/copy";

const links = [
  { href: "/ai", label: siteCopy.menu.ai },
  { href: "/about", label: siteCopy.menu.about },
];

const scrollSlack = 24;

/** The other pages, on phones and tablets. The panel opens under the header and the page slides down to make room. */
export function PhoneMenu({ current }: { current: string }) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const start = window.scrollY;
    const close = () => setOpen(false);

    const onScroll = () => {
      if (Math.abs(window.scrollY - start) > scrollSlack) close();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      close();
      buttonRef.current?.focus();
    };
    const onFocus = (event: FocusEvent) => {
      if (event.target instanceof Node && !boxRef.current?.contains(event.target)) close();
    };

    // globals.css moves the page while this is set.
    root.dataset.menu = "open";
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKey);
    document.addEventListener("focusin", onFocus);
    return () => {
      delete root.dataset.menu;
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("focusin", onFocus);
    };
  }, [open]);

  return (
    <div ref={boxRef} className="lg:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls="phone-menu"
        aria-label={siteCopy.menu.open}
        onClick={() => setOpen(!open)}
        className="-mr-2.5 inline-flex size-11 items-center justify-center rounded-lg active:bg-ink"
      >
        <span aria-hidden="true" className="menu-icon">
          <span />
          <span />
          <span />
        </span>
      </button>
      <div aria-hidden="true" onClick={() => setOpen(false)} className="menu-shade" />
      <nav id="phone-menu" aria-label={siteCopy.menu.open} className="menu-panel">
        <ul className="page">
          {links.map(({ href, label }) => (
            <li key={href} className="border-t border-oat/15">
              <Link
                href={href}
                aria-current={href === current ? "page" : undefined}
                onClick={() => setOpen(false)}
                className={`flex h-14 items-center text-xl -outline-offset-4 active:text-forest-soft ${href === current ? "font-semibold" : ""}`}
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
