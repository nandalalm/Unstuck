import Link from "next/link";
import type { CSSProperties } from "react";
import { industries } from "@/content";
import { IndustryIcon } from "./industry-icon";
import { Opening } from "./opening";

/** The ten industries as large buttons. */
export function IndustryList() {
  return (
    <ul className="grid grid-cols-2 gap-2.5 sm:gap-3 md:grid-cols-3 lg:grid-cols-5 lg:gap-4">
      {industries.map((industry, index) => (
        <li key={industry.slug} className="draw-icon" style={{ "--turn": index } as CSSProperties}>
          <Link
            href={`/${industry.slug}`}
            className="flex h-full min-h-28 flex-col gap-4 rounded-2xl border border-transparent bg-sage p-4 font-semibold transition-colors duration-150 hover:border-forest active:border-forest active:bg-forest-soft lg:min-h-36 lg:gap-5 lg:p-5 lg:text-lg"
          >
            <IndustryIcon slug={industry.slug} className="size-7 text-forest lg:size-8" />
            <span className="leading-snug">{industry.name}</span>
            <Opening title={industry.name} />
          </Link>
        </li>
      ))}
    </ul>
  );
}
