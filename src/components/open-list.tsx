"use client";

import { useEffect, useState, type ReactNode } from "react";
import { ExpandIcon } from "@/components/icons";

export type OpenListItem = {
  id: string;
  name: string;
  /** A few words beside the name. */
  note?: string;
  /** Shown once the item is pressed. */
  panel: ReactNode;
};

/** A plain list. Pressing a name shows what belongs to it, and the address remembers which one is open. */
export function OpenList({ items }: { items: OpenListItem[] }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [linkedId, setLinkedId] = useState<string | null>(null);

  useEffect(() => {
    function openFromAddress() {
      const id = window.location.hash.slice(1);
      if (!items.some((item) => item.id === id)) return;
      setOpenId(id);
      setLinkedId(id);
    }
    openFromAddress();
    window.addEventListener("hashchange", openFromAddress);
    return () => window.removeEventListener("hashchange", openFromAddress);
  }, [items]);

  // Runs once the panel is on the page, so its height cannot move the row afterwards.
  useEffect(() => {
    if (!linkedId) return;
    const frame = requestAnimationFrame(() => document.getElementById(`item-${linkedId}`)?.scrollIntoView({ behavior: "instant" }));
    return () => cancelAnimationFrame(frame);
  }, [linkedId]);

  function toggle(id: string) {
    const next = openId === id ? null : id;
    setOpenId(next);
    window.history.replaceState(null, "", next ? `#${next}` : window.location.pathname);
  }

  return (
    <ul className="mt-6 border-t border-line lg:mt-8">
      {items.map((item) => {
        const open = item.id === openId;
        return (
          <li key={item.id} id={`item-${item.id}`} className="border-b border-line">
            <h2 className="tracking-normal">
              <button
                type="button"
                onClick={() => toggle(item.id)}
                aria-expanded={open}
                aria-controls={open ? `${item.id}-panel` : undefined}
                className="flex min-h-14 w-full items-center gap-3 py-2.5 text-left hover:text-forest active:bg-forest-soft"
              >
                <ExpandIcon />
                <span className="flex-1 sm:flex sm:items-baseline sm:justify-between sm:gap-6">
                  <span className="block text-lg font-semibold">{item.name}</span>
                  <span className="block text-sm font-normal text-ink-soft">{item.note}</span>
                </span>
              </button>
            </h2>
            {open && <div id={`${item.id}-panel`}>{item.panel}</div>}
          </li>
        );
      })}
    </ul>
  );
}
