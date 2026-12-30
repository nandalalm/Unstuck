"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { siteCopy } from "@/content/copy";
import { GridIcon, ReuseIcon, SearchIcon } from "./icons";
import { Opening } from "./opening";
import { PhoneMenu } from "./phone-menu";

type Props = { industries: string[] };

/** Industry pages belong to "Industries", so they count as the home page here. */
function useCurrent(industries: string[]) {
  const pathname = usePathname();
  return industries.includes(pathname.slice(1)) ? "/" : pathname;
}

/** The three main places, always in reach of a thumb on phones and tablets. */
export function BottomTabs({ industries }: Props) {
  const current = useCurrent(industries);

  return (
    <nav
      aria-label={siteCopy.mainNav}
      className="fixed inset-x-0 bottom-0 z-20 border-t border-oat/15 bg-forest pb-[env(safe-area-inset-bottom)] [--focus:var(--color-oat)] lg:hidden print:hidden"
    >
      <ul className="mx-auto grid max-w-xl grid-cols-3">
        <Tab href="/" current={current === "/"} label={siteCopy.nav.industries} icon={<GridIcon />} />
        <Tab href="/problems" current={current === "/problems"} label={siteCopy.nav.search} icon={<SearchIcon />} />
        <Tab href="/tools" current={current === "/tools"} label={siteCopy.nav.tools} icon={<ReuseIcon />} />
      </ul>
    </nav>
  );
}

type TabProps = { href: string; current: boolean; label: string; icon: ReactNode };

function Tab({ href, current, label, icon }: TabProps) {
  return (
    <li>
      <Link
        href={href}
        aria-current={current ? "page" : undefined}
        className={`relative flex min-h-[calc(var(--tabs-height)-env(safe-area-inset-bottom))] flex-col items-center justify-center gap-1 text-sm -outline-offset-4 active:bg-oat/10 [&_svg]:size-5.5 ${
          current ? "font-semibold text-oat" : "text-forest-soft"
        }`}
      >
        {icon}
        <span>{label}</span>
        <Opening title={label} />
      </Link>
    </li>
  );
}

const headerLinks = [
  { href: "/", label: siteCopy.nav.industries },
  { href: "/tools", label: siteCopy.nav.tools },
  { href: "/ai", label: siteCopy.nav.ai },
  { href: "/about", label: siteCopy.nav.about },
];

/** Every page by name on wide screens, and a menu for the others on phones. */
export function HeaderLinks({ industries }: Props) {
  const current = useCurrent(industries);

  return (
    <>
      <nav aria-label={siteCopy.mainNav} className="hidden lg:block">
        <ul className="flex items-center gap-x-10">
          {headerLinks.map(({ href, label }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={href === current ? "page" : undefined}
                className={`relative inline-flex min-h-11 items-center hover:text-oat ${
                  href === current
                    ? "font-semibold after:absolute after:inset-x-0 after:bottom-1 after:h-0.5 after:rounded-full after:bg-forest-soft"
                    : "text-forest-soft"
                }`}
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <PhoneMenu current={current} />
    </>
  );
}
