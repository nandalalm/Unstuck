import Link from "next/link";
import { industries, meta } from "@/content";
import { siteCopy } from "@/content/copy";
import { HeaderSearch } from "@/features/search/header-search";
import { HeaderScroll } from "./header-scroll";
import { HeaderLinks } from "./primary-tabs";

export function SiteHeader() {
  return (
    <header className="site-header sticky top-0 z-20 text-oat [--focus:var(--color-oat)] print:hidden">
      <HeaderScroll />
      {/* The colour is here, not on the header, so the phone menu can wait behind it. */}
      <div className="header-bar bg-forest">
        <div className="page flex h-14 items-center gap-x-10 lg:h-18">
          <Link href="/" className="mr-auto inline-flex min-h-11 items-center text-xl font-semibold tracking-tight lg:mr-0">
            {meta.name}
            <span className="sr-only">, {siteCopy.home}</span>
          </Link>
          <HeaderSearch />
          <HeaderLinks industries={industries.map(({ slug }) => slug)} />
        </div>
      </div>
    </header>
  );
}
