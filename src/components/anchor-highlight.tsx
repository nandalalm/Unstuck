"use client";

import { useEffect } from "react";

/** Opens the problem named in the address, marks it for a moment, and moves keyboard focus to it. */
export function AnchorHighlight() {
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let frame = 0;
    let row: HTMLElement | null = null;

    const clear = () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      row?.removeAttribute("data-highlight");
    };

    const show = () => {
      clear();
      frame = requestAnimationFrame(mark);
    };

    // One frame later, because the row may be in a part of the page that is only now being shown.
    const mark = () => {
      row = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
      if (!row?.classList.contains("problem-row")) return;
      row.querySelector("details")?.setAttribute("open", "");
      row.setAttribute("data-highlight", "");
      row.focus({ preventScroll: true });
      timer = setTimeout(clear, 2500);
    };

    show();
    window.addEventListener("hashchange", show);
    return () => {
      window.removeEventListener("hashchange", show);
      clear();
    };
  }, []);

  return null;
}
