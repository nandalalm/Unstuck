import Link from "next/link";
import { industries } from "@/content";
import type { ProblemView } from "@/content/view";
import { problemHref } from "@/lib/links";

/** Problems with their fixes, grouped by industry. Each one opens on its industry page. */
export function ProblemLinks({ problems }: { problems: ProblemView[] }) {
  return (
    <ul className="pb-4 pl-7">
      {industries.map(({ slug, name }) => {
        const own = problems.filter((problem) => problem.industry.slug === slug);
        if (own.length === 0) return null;
        return (
          <li key={slug} className="border-t border-line py-3 md:grid md:grid-cols-[1fr_2.2fr] md:gap-x-8">
            <h3 className="text-sm font-medium text-ink-soft md:text-base">{name}</h3>
            <ul className="space-y-3">
              {own.map((problem) => (
                <li key={problem.id}>
                  <Link href={problemHref(problem)} prefetch={false} className="problem-link group block min-h-11 active:bg-forest-soft/40">
                    <span className="block font-semibold underline-offset-4 group-hover:underline">{problem.problem}</span>
                    <span className="block max-w-[42rem]">{problem.solution}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        );
      })}
    </ul>
  );
}
