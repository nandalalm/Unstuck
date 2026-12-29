import { problemHref } from "@/lib/links";
import { contains, matches, toSearchable, toTerms, type SearchProblem } from "./match";

export type Suggestion = { href: string; title: string; detail?: string };

const limit = 6;
let request: Promise<SearchProblem[]> | undefined;

/** Fetched once, the first time someone uses the field. A failed try can be repeated. */
export function loadProblems() {
  request ??= fetch("/search-data").then((response) => {
    if (!response.ok) throw new Error(`Search data: ${response.status}`);
    return response.json() as Promise<SearchProblem[]>;
  });
  request.catch(() => (request = undefined));
  return request;
}

/** Industries by name first, then problems: those that say the words, those in a matching industry, then the others. */
export function suggest(problems: SearchProblem[], query: string): Suggestion[] {
  const terms = toTerms(query);
  if (terms.length === 0) return [];

  const industries = [...new Map(problems.map(({ industry }) => [industry.slug, industry.name]))]
    .filter(([, name]) => contains(name, terms))
    .map(([slug, title]) => ({ href: `/${slug}`, title }));

  const rank = ({ problem, industry }: SearchProblem) => (contains(problem, terms) ? 0 : contains(industry.name, terms) ? 1 : 2);
  const found = problems
    .filter((problem) => matches(toSearchable(problem), terms))
    .toSorted((a, b) => rank(a) - rank(b))
    .map((problem) => ({ href: problemHref(problem), title: problem.problem, detail: problem.industry.name }));

  return [...industries, ...found].slice(0, limit);
}
