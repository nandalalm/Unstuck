import { z } from "zod";

/* Build time only. Pages import types from here, never the schema itself. */

const text = z.string().min(1).refine((value) => value === value.trim(), "has spaces at the start or end");
const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "is not a valid slug");
const problemId = z.string().regex(/^([1-9]|10)\.[1-5]\.[1-5]$/, "is not a valid problem number");
const typeId = z.enum(["tool", "automate", "ai"]);

const problem = z.strictObject({
  id: problemId,
  problem: text,
  solution: text,
  type: typeId,
  sharedTool: slug.nullable(),
});

const area = z.strictObject({ slug, name: text, problems: z.array(problem).length(5) });

const industry = z.strictObject({
  number: z.number().int().min(1).max(10),
  slug,
  name: text,
  shortName: text.max(8),
  lead: text,
  areas: z.array(area).length(5),
});

const reservedSlugs = ["problems", "tools", "ai", "about"];

function findRepeat(values: string[]) {
  return values.find((value, index) => values.indexOf(value) !== index);
}

export const contentSchema = z
  .strictObject({
    meta: z.strictObject({
      name: text,
      title: text,
      date: text,
      basis: text,
      author: z.strictObject({
        name: text,
        role: text,
        city: text,
        email: z.email(),
        portfolio: z.url(),
        github: z.url(),
        linkedin: z.url(),
      }),
    }),
    solutionTypes: z
      .array(z.strictObject({ id: typeId, name: text, description: text }))
      .length(3),
    sharedTools: z.array(z.strictObject({ id: slug, name: text })).length(12),
    rules: z.array(z.strictObject({ title: text, text })).min(1),
    industries: z.array(industry).length(10),
    facts: z.array(z.strictObject({ title: text, text, source: text, url: z.url() })).length(6),
  })
  .superRefine((content, context) => {
    const fail = (message: string) => context.addIssue({ code: "custom", message });
    const tools = new Set(content.sharedTools.map((tool) => tool.id));
    const problems = content.industries.flatMap((item) => item.areas.flatMap((entry) => entry.problems));

    const unique: [string, string[]][] = [
      // Part of every problem number. It is not the place in the list, which can change.
      ["industry number", content.industries.map((item) => String(item.number))],
      ["industry slug", content.industries.map((item) => item.slug)],
      ["industry shortName", content.industries.map((item) => item.shortName)],
      ["solution type", content.solutionTypes.map((type) => type.id)],
      ["shared tool", content.sharedTools.map((tool) => tool.id)],
      ["problem number", problems.map((item) => item.id)],
    ];
    for (const [label, values] of unique) {
      const repeat = findRepeat(values);
      if (repeat) fail(`${label} "${repeat}" is used more than once`);
    }

    content.industries.forEach((item) => {
      if (reservedSlugs.includes(item.slug)) fail(`"${item.slug}" is already the address of another page`);

      const repeat = findRepeat(item.areas.map((entry) => entry.slug));
      if (repeat) fail(`area "${repeat}" is used twice in "${item.slug}"`);

      // Numbers are fixed addresses. The order on the page is the order in the file.
      item.areas.forEach((entry) =>
        entry.problems.forEach((current) => {
          const group = entry.problems[0]?.id.split(".")[1];
          if (!current.id.startsWith(`${item.number}.${group}.`)) fail(`problem ${current.id} is in the wrong place, "${entry.name}"`);
          if (current.sharedTool && !tools.has(current.sharedTool)) {
            fail(`problem ${current.id} uses an unknown shared tool "${current.sharedTool}"`);
          }
        }),
      );
    });
  });

/** Kept beside content.json: what each fix needs, and what the AI fixes do. */
export function extrasSchema(content: Content) {
  const known = new Set(content.industries.flatMap((item) => item.areas.flatMap((entry) => entry.problems.map(({ id }) => id))));
  const aiProblems = content.industries.flatMap((item) =>
    item.areas.flatMap((entry) => entry.problems.filter(({ type }) => type === "ai").map(({ id }) => id)),
  );
  return z
    .strictObject({
      aiUses: z.array(z.strictObject({ id: slug, name: text, problems: z.array(problemId).min(1) })),
      aiQuestions: z.record(slug, text),
      needs: z.record(problemId, z.array(text).min(1).max(4)),
    })
    .superRefine(({ aiUses, aiQuestions, needs }, context) => {
      const fail = (message: string) => context.addIssue({ code: "custom", message });
      const grouped = aiUses.flatMap((use) => use.problems);
      const repeat = findRepeat(grouped);
      if (repeat) fail(`${repeat} is in two AI groups`);
      for (const id of aiProblems) if (!grouped.includes(id)) fail(`${id} uses AI but is in no AI group`);
      for (const id of grouped) if (!aiProblems.includes(id)) fail(`${id} is in an AI group but does not use AI`);
      for (const name of Object.keys(aiQuestions)) {
        if (!content.industries.some((item) => item.slug === name)) fail(`"${name}" is not an industry`);
      }
      for (const id of Object.keys(needs)) if (!known.has(id)) fail(`needs: ${id} is not a problem`);
      for (const id of known) if (!needs[id]) fail(`${id} does not say what it needs`);
    });
}

export type Extras = {
  aiUses: { id: string; name: string; problems: string[] }[];
  aiQuestions: Record<string, string | undefined>;
  needs: Record<string, string[] | undefined>;
};
export type Content = z.infer<typeof contentSchema>;
export type Industry = Content["industries"][number];
export type Area = Industry["areas"][number];
export type Problem = Area["problems"][number];
export type SolutionType = Content["solutionTypes"][number];
export type SolutionTypeId = SolutionType["id"];
