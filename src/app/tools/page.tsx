import type { Metadata } from "next";
import { OpenList } from "@/components/open-list";
import { PageTitle } from "@/components/page-title";
import { ProblemLinks } from "@/components/problem-links";
import { allProblems, sharedTools } from "@/content";
import { toolsCopy } from "@/content/copy";

export const metadata: Metadata = { title: toolsCopy.title, description: toolsCopy.description };

const tools = sharedTools
  .map((tool) => {
    const problems = allProblems.filter((problem) => problem.tool?.id === tool.id);
    return { ...tool, problems, industries: new Set(problems.map((problem) => problem.industry.slug)).size };
  })
  .toSorted((a, b) => b.industries - a.industries)
  .map(({ id, name, problems, industries }) => ({
    id,
    name,
    note: toolsCopy.summary(industries),
    panel: <ProblemLinks problems={problems} />,
  }));

export default function ToolsPage() {
  return (
    <div className="page">
      <PageTitle title={toolsCopy.heading}>{toolsCopy.intro}</PageTitle>
      <OpenList items={tools} />
    </div>
  );
}
