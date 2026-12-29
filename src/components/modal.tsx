"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type Props = { open: boolean; onClose: () => void; titleId: string; className?: string; children: ReactNode };

/** A native dialog: the browser traps focus, closes it with Escape and returns focus afterwards. */
export function Modal({ open, onClose, titleId, className = "", children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  // The content stays until the closing movement is over.
  const [present, setPresent] = useState(open);
  if (open && !present) setPresent(true);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      const trigger = document.activeElement?.getBoundingClientRect();
      dialog.showModal();
      // Grows out of the control that opened it, and shrinks back into it.
      if (trigger) {
        const x = trigger.left + trigger.width / 2 - dialog.offsetLeft;
        const y = trigger.top + trigger.height / 2 - dialog.offsetTop;
        dialog.style.transformOrigin = `${x}px ${y}px`;
      }
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  async function closed() {
    onClose();
    const dialog = ref.current;
    if (!dialog) return;
    await Promise.allSettled(dialog.getAnimations().map((animation) => animation.finished));
    if (!dialog.open) setPresent(false);
  }

  return (
    <dialog
      ref={ref}
      inert={!open}
      aria-labelledby={titleId}
      onClose={closed}
      onClick={(event) => event.target === event.currentTarget && onClose()}
      className={`modal bg-oat text-ink ${className}`}
    >
      {present && children}
    </dialog>
  );
}
