import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AnchorHighlight } from "@/components/anchor-highlight";
import { ChangeIndustry } from "@/components/change-industry";
import { ProblemItem } from "@/components/problem-item";
import { getProblem, industries } from "@/content";
import { industryCopy } from "@/content/copy";

export const dynamicParams = false;

export const generateStaticParams = () => industries.map((industry) => ({ industry: industry.slug }));

const choices = industries.map(({ slug, name }) => ({ slug, name }));

async function getIndustry(params: PageProps<"/[industry]">["params"]) {
  const { industry: slug } = await params;
  const industry = industries.find((item) => item.slug === slug);
  if (!industry) notFound();
  return industry;
}

export async function generateMetadata({ params }: PageProps<"/[industry]">): Promise<Metadata> {
  const industry = await getIndustry(params);
  return { title: industry.name, description: industryCopy.description(industry.name) };
}

export default async function IndustryPage({ params }: PageProps<"/[industry]">) {
  const industry = await getIndustry(params);

  return (
    <div className="page">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3 pt-6 lg:pt-12">
        <h1 className="text-4xl">{industry.name}</h1>
        <ChangeIndustry current={industry.slug} industries={choices} />
      </div>
      <p className="mt-3 max-w-[38rem] text-lg text-ink-soft lg:text-xl">{industry.lead}</p>

      <div className="lg:pt-2">
        {industry.areas.map((area) => (
          <section key={area.slug} id={area.slug} aria-labelledby={`${area.slug}-title`} className="scroll-mt-4 pt-8 lg:pt-12">
            <h2 id={`${area.slug}-title`} className="border-b border-line pb-2 text-xl">
              {area.name}
            </h2>
            <ul>
              {area.problems.map(({ id }) => (
                <ProblemItem key={id} problem={getProblem(id)} anchor />
              ))}
            </ul>
          </section>
        ))}
      </div>
      <AnchorHighlight />
    </div>
  );
}
