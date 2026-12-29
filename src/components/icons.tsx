import type { ReactNode } from "react";

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 16 16"
      className="size-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="square"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

/** A plus that turns into a minus while its row is open. globals.css hides the upright line. */
export const ExpandIcon = () => (
  <Icon>
    <path d="M3 8h10" />
    <path className="expand-upright" d="M8 3v10" />
  </Icon>
);

export const CheckIcon = () => (
  <Icon>
    <path d="m3 8.5 3.5 3.5L13 4.5" />
  </Icon>
);

export const GridIcon = () => (
  <Icon>
    <path d="M2.5 2.5h4v4h-4zM9.5 2.5h4v4h-4zM2.5 9.5h4v4h-4zM9.5 9.5h4v4h-4z" />
  </Icon>
);

/** One sheet copied to another: built once, used again. */
export const ReuseIcon = () => (
  <Icon>
    <path d="M5.5 5.5h8v8h-8zM10.5 2.5h-8v8" />
  </Icon>
);

export const SearchIcon = () => (
  <Icon>
    <path d="M10.5 10.5 14 14M12 7A5 5 0 1 1 2 7a5 5 0 0 1 10 0Z" />
  </Icon>
);

export const CloseIcon = () => (
  <Icon>
    <path d="m3.5 3.5 9 9M12.5 3.5l-9 9" />
  </Icon>
);
