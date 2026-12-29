import Link from "next/link";
import type { ReactNode } from "react";
import { industryCopy } from "@/content/copy";
import type { ProblemView } from "@/content/view";
import { ExpandIcon } from "./icons";
import { NeedsList } from "./needs-list";
import { TypeLabel } from "./type-label";

type Props = {
  problem: ProblemView;
  /** Makes the row the target of links such as /restaurants#1.3.2. */
  anchor?: boolean;
  /** Wraps text, for example to mark search matches. */
  format?: (text: string) => ReactNode;
};

/** The problem and its fix. Pressing it shows what is needed. */
export function ProblemItem({ problem, anchor, format = (text) => text }: Props) {
  return (
    <li
      id={anchor ? problem.id : undefined}
      tabIndex={anchor ? -1 : undefined}
      className="problem-row scroll-mt-6 border-b border-line outline-none first:scroll-mt-20"
    >
      <details>
        <summary className="grid cursor-pointer grid-cols-[1rem_1fr] gap-x-3 py-4 hover:text-forest active:bg-forest-soft/40 lg:grid-cols-[1rem_1fr_1.1fr] lg:gap-x-5 lg:py-5">
          <span className="mt-1.5">
            <ExpandIcon />
          </span>
          <h3 className="text-lg text-pretty">{format(problem.problem)}</h3>
          <span className="fix col-start-2 mt-1 text-pretty lg:col-start-3 lg:mt-0.5">{format(problem.solution)}</span>
        </summary>
        {/* What is needed sits under the problem, the rest under the fix. */}
        <div className="grid gap-x-5 gap-y-4 pb-6 pl-7 lg:grid-cols-[1fr_1.1fr] lg:pl-9">
          <div>
            <h4 className="text-sm font-semibold text-forest">{industryCopy.needs}</h4>
            <div className="mt-1">
              <NeedsList needs={problem.needs} />
            </div>
          </div>
          <div className="space-y-2">
            <p>
              <TypeLabel type={problem.type} name={problem.typeName} />
            </p>
            {problem.tool && (
              <p className="text-sm text-ink-soft">
                {industryCopy.sharedTool}{" "}
                <Link href={`/tools#${problem.tool.id}`} prefetch={false} className="link inline-block py-1.5 hover:text-ink">
                  {problem.tool.name}
                </Link>
              </p>
            )}
          </div>
        </div>
      </details>
    </li>
  );
}
