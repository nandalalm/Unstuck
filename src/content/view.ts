import type { SolutionTypeId } from "./schema";

/** One problem with every name filled in, ready to show or search. Safe to use in the browser. */
export type ProblemView = {
  id: string;
  problem: string;
  solution: string;
  type: SolutionTypeId;
  typeName: string;
  tool: { id: string; name: string } | null;
  industry: { slug: string; name: string };
  area: string;
  /** What the fix needs, from extras.json. */
  needs: string[];
};

export type Option = { id: string; name: string };
