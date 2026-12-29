"use client";

import type Lenis from "lenis";
import { useEffect } from "react";
import { prefersLessMotion } from "@/lib/motion";

/** Smooth wheel scrolling with a mouse or trackpad. Phones already scroll smoothly, so they never download it. */
export function SmoothScroll() {
  useEffect(() => {
    if (prefersLessMotion() || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let lenis: Lenis | undefined;
    let left = false;

    // A press ends the glide, or it would carry on over a jump made by that press.
    const settle = () => {
      lenis?.stop();
      lenis?.start();
    };
    window.addEventListener("pointerdown", settle);

    void import("lenis").then(({ default: Scroller }) => {
      if (left) return;
      lenis = new Scroller({
        autoRaf: true,
        stopInertiaOnNavigate: true,
        // These scroll by themselves.
        prevent: (node) => node.matches("dialog, select, [popover]"),
      });
    });

    return () => {
      left = true;
      window.removeEventListener("pointerdown", settle);
      lenis?.destroy();
    };
  }, []);

  return null;
}
