import type { ProblemView } from "@/content/view";

export const problemHref = (problem: Pick<ProblemView, "id" | "industry">) => `/${problem.industry.slug}#${problem.id}`;
