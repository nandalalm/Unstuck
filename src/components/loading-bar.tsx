"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

const showAfter = 150;
const giveUpAfter = 20000;

/** Where a press leads, or null when it stays on this page or leaves the site. */
function nextPath(event: MouseEvent | SubmitEvent) {
  if (!(event.target instanceof Element)) return null;
  let address: string | undefined;
  if (event instanceof MouseEvent) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
    address = event.target.closest<HTMLAnchorElement>("a[href]")?.href;
  } else {
    address = event.target.closest("form")?.action;
  }
  if (!address) return null;
  const url = new URL(address);
  return url.origin === window.location.origin && url.pathname !== window.location.pathname ? url.pathname : null;
}

/** A thin line along the top while the next page is slow to arrive. Quick pages never show it. */
export function LoadingBar() {
  const pathname = usePathname();
  const [leaving, setLeaving] = useState<string | null>(null);
  const lastPath = useRef(pathname);

  // Once someone has left the home page, its icons no longer draw themselves. See globals.css.
  useLayoutEffect(() => {
    if (lastPath.current === "/" && pathname !== "/") document.documentElement.dataset.seenHome = "";
    lastPath.current = pathname;
  }, [pathname]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    function onPress(event: MouseEvent | SubmitEvent) {
      if (!nextPath(event)) return;
      const from = window.location.pathname;
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (window.location.pathname !== from) return;
        setLeaving(from);
        timer = setTimeout(() => setLeaving(null), giveUpAfter);
      }, showAfter);
    }

    document.addEventListener("click", onPress);
    document.addEventListener("submit", onPress);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("click", onPress);
      document.removeEventListener("submit", onPress);
    };
  }, []);

  if (!leaving) return null;
  const done = leaving !== pathname;

  return (
    <div
      aria-hidden="true"
      data-loading-bar
      data-done={done || undefined}
      onAnimationEnd={() => done && setLeaving(null)}
      className="loading-bar print:hidden"
    />
  );
}
