import { meta } from "@/content";
import { siteCopy } from "@/content/copy";

/** The layout keeps this at the bottom of the screen on short pages. */
export function SiteFooter() {
  return (
    <footer className="page pt-10 pb-[calc(var(--tabs-height)+1rem)] text-xs text-ink-soft sm:text-sm lg:pt-14 lg:pb-5 print:hidden">
      <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 border-t border-line pt-4">
        <p>
          {meta.author.name}, {meta.author.role}
        </p>
        <p>{siteCopy.builtWith}</p>
      </div>
    </footer>
  );
}
