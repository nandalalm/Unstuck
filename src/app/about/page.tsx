import type { Metadata } from "next";
import type { ReactNode } from "react";
import { PageTitle } from "@/components/page-title";
import { meta, rules } from "@/content";
import { aboutCopy } from "@/content/copy";

export const metadata: Metadata = { title: aboutCopy.title, description: aboutCopy.description };

const { author } = meta;

const contacts = [
  { label: aboutCopy.email, text: author.email, href: `mailto:${author.email}` },
  { label: aboutCopy.linkedin, text: author.linkedin, href: author.linkedin },
  { label: aboutCopy.portfolio, text: author.portfolio, href: author.portfolio },
  { label: aboutCopy.github, text: author.github, href: author.github },
];

export default function AboutPage() {
  return (
    <div className="page">
      <PageTitle title={aboutCopy.title} />

      <Section title={aboutCopy.basis}>
        <p className="max-w-[42rem]">{meta.basis}</p>
      </Section>

      <Section title={aboutCopy.contact}>
        <p>
          <span className="font-semibold">{author.name}</span>, {author.role}, {author.city}
        </p>
        <dl className="mt-2">
          {contacts.map(({ label, text, href }) => (
            <div key={label} className="grid grid-cols-[6rem_1fr] items-center">
              <dt className="text-ink-soft">{label}</dt>
              <dd className="min-w-0">
                <a href={href} className="link inline-flex min-h-11 max-w-full items-center break-all">
                  {text.replace(/^https:\/\/(www\.)?|\/$/g, "")}
                </a>
              </dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section title={aboutCopy.rules}>
        <dl className="space-y-3">
          {rules.map((rule) => (
            <div key={rule.title}>
              <dt className="font-semibold">{rule.title}</dt>
              <dd>{rule.text}</dd>
            </div>
          ))}
        </dl>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-6 border-t border-line pt-5 lg:grid lg:grid-cols-[18rem_1fr] lg:gap-x-8">
      <h2 className="text-xl">{title}</h2>
      <div className="mt-2 lg:mt-0">{children}</div>
    </section>
  );
}
