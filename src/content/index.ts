import "server-only";
import json from "./content.json";
import extrasJson from "./extras.json";
import type { Content, Extras } from "./schema";
import type { ProblemView } from "./view";

/* The shape is checked by scripts/validate-content.ts before every build. */
const content = json as Content;
const extras: Extras = extrasJson;

export const { meta, sharedTools, industries, rules } = content;
export const { aiUses, aiQuestions } = extras;

const typeNames = new Map(content.solutionTypes.map((type) => [type.id, type.name]));
const toolNames = new Map(sharedTools.map((tool) => [tool.id, tool.name]));

export const allProblems: ProblemView[] = industries.flatMap((industry) =>
  industry.areas.flatMap((area) =>
    area.problems.map(({ sharedTool, ...problem }) => ({
      ...problem,
      typeName: typeNames.get(problem.type) ?? problem.type,
      tool: sharedTool ? { id: sharedTool, name: toolNames.get(sharedTool) ?? sharedTool } : null,
      industry: { slug: industry.slug, name: industry.name },
      area: area.name,
      needs: extras.needs[problem.id] ?? [],
    })),
  ),
);

const problemsById = new Map(allProblems.map((problem) => [problem.id, problem]));

export function getProblem(id: string): ProblemView {
  const found = problemsById.get(id);
  if (!found) throw new Error(`Unknown problem ${id}`);
  return found;
}
