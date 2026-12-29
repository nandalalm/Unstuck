import { useRef, type PointerEvent } from "react";

type Drag = {
  pointerId: number;
  dialog: HTMLElement;
  startY: number;
  /** Where the sheet was when it was picked up. */
  from: number;
  y: number;
  time: number;
  speed: number;
  moved: boolean;
};

const slack = 5;
const pull = 90;

/** Down follows the finger. Up gives less and less, like a rubber band. */
const resist = (distance: number) => (distance >= 0 ? distance : -pull * (1 - 1 / (1 - distance / (pull * 1.8))));

/** Lets the top of a bottom sheet be dragged. A long or quick pull down closes it; anything else springs back. */
export function useSheetDrag(onClose: () => void) {
  const drag = useRef<Drag | null>(null);

  function start(event: PointerEvent<HTMLElement>) {
    const dialog = event.currentTarget.closest("dialog");
    const onButton = event.target instanceof Element && event.target.closest("button");
    if (!dialog || onButton || !event.isPrimary || event.button !== 0) return;
    // From the first touch, or a quick pull leaves this area before it is noticed.
    event.currentTarget.setPointerCapture(event.pointerId);
    // Picks the sheet up where it is, even halfway through springing back.
    const from = parseFloat(getComputedStyle(dialog).translate.split(" ")[1] ?? "0");
    const y = event.clientY;
    drag.current = { pointerId: event.pointerId, dialog, startY: y, from, y, time: event.timeStamp, speed: 0, moved: false };
  }

  function move(event: PointerEvent<HTMLElement>) {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    const distance = event.clientY - current.startY;
    if (!current.moved) {
      if (Math.abs(distance) < slack) return;
      current.moved = true;
      current.dialog.dataset.dragging = "";
    }
    const elapsed = event.timeStamp - current.time;
    if (elapsed > 0) current.speed = (event.clientY - current.y) / elapsed;
    current.y = event.clientY;
    current.time = event.timeStamp;
    current.dialog.style.translate = `0 ${resist(current.from + distance)}px`;
  }

  function end(event: PointerEvent<HTMLElement>) {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    drag.current = null;
    if (!current.moved) return;
    const { dialog, startY, from, y, time, speed } = current;
    const distance = from + y - startY;
    const flicked = speed > 0.5 && event.timeStamp - time < 80;
    delete dialog.dataset.dragging;
    dialog.style.translate = "";
    if (event.type === "pointerup" && (distance > dialog.offsetHeight * 0.35 || (flicked && distance > 0))) onClose();
  }

  return { onPointerDown: start, onPointerMove: move, onPointerUp: end, onPointerCancel: end };
}
