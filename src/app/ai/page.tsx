import type { Metadata } from "next";
import { OpenList } from "@/components/open-list";
import { PageTitle } from "@/components/page-title";
import { ProblemLinks } from "@/components/problem-links";
import { aiQuestions, aiUses, getProblem, industries } from "@/content";
import { aiCopy } from "@/content/copy";

export const metadata: Metadata = { title: aiCopy.title, description: aiCopy.description };

const questions = industries.flatMap(({ slug, name }) => {
  const question = aiQuestions[slug];
  return question ? [{ name, question }] : [];
});

const uses = [
  {
    id: "ask",
    name: aiCopy.ask,
    note: aiCopy.summary(questions.length),
    panel: (
      <div className="pb-4 pl-7">
        <p className="max-w-[42rem] pb-3">{aiCopy.askNote}</p>
        <dl>
          {questions.map(({ name, question }) => (
            <div key={name} className="border-t border-line py-3 md:grid md:grid-cols-[1fr_2.2fr] md:gap-x-8">
              <dt className="text-sm font-medium text-ink-soft md:text-base">{name}</dt>
              <dd className="font-semibold">“{question}”</dd>
            </div>
          ))}
        </dl>
      </div>
    ),
  },
  ...aiUses.map(({ id, name, problems }) => ({
    id,
    name,
    note: aiCopy.summary(problems.length),
    panel: <ProblemLinks problems={problems.map(getProblem)} />,
  })),
];

export default function AiPage() {
  return (
    <div className="page">
      <PageTitle title={aiCopy.title}>{aiCopy.intro}</PageTitle>
      <OpenList items={uses} />
    </div>
  );
}
