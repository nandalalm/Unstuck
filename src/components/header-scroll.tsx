"use client";

import { useEffect } from "react";

const step = 10;
export const keepNearTop = 80;

/** Slides the header away while scrolling down and brings it back on the way up. The movement itself is in globals.css. */
export function HeaderScroll() {
  useEffect(() => {
    const root = document.documentElement;
    let last = window.scrollY;

    function onScroll() {
      // Phones let the page bounce past both ends, which is not a change of direction.
      const end = root.scrollHeight - window.innerHeight;
      const y = Math.min(Math.max(window.scrollY, 0), end);
      const near = y < keepNearTop;
      if (!near && Math.abs(y - last) < step) return;
      const hide = !near && y > last && root.dataset.menu !== "open";
      last = y;
      if (hide === (root.dataset.header === "away")) return;
      if (hide) root.dataset.header = "away";
      else delete root.dataset.header;
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      delete root.dataset.header;
    };
  }, []);

  return null;
}
