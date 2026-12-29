"use client";

import { usePathname } from "next/navigation";
import { SearchForm } from "./search-form";

/** Always open in the header of wide screens. The Problems page has its own field. */
export function HeaderSearch() {
  const hidden = usePathname() === "/problems";

  return <div className="mr-auto hidden max-w-xs flex-1 lg:block">{!hidden && <SearchForm id="header-search" />}</div>;
}
