import type { Metadata } from "next";
import { PageTitle } from "@/components/page-title";
import { allProblems, industries } from "@/content";
import { problemsCopy } from "@/content/copy";
import { ProblemBrowser } from "@/features/search/problem-browser";

const description = problemsCopy.description(allProblems.length);

export const metadata: Metadata = { title: problemsCopy.title, description };

export default function ProblemsPage() {
  return (
    <div className="page">
      <PageTitle title={problemsCopy.title} />
      <ProblemBrowser
        problems={allProblems}
        industries={industries.map(({ slug, name }) => ({ id: slug, name }))}
      />
    </div>
  );
}
