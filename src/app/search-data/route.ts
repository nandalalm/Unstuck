import { allProblems } from "@/content";

export const dynamic = "force-static";

/** What the header search needs for its suggestions. Pre-built, and only asked for once someone uses the field. */
export function GET() {
  const problems = allProblems.map(({ id, problem, solution, industry, area }) => ({ id, problem, solution, industry, area }));
  return Response.json(problems, { headers: { "X-Robots-Tag": "noindex" } });
}
