import { readFileSync } from "node:fs";
import { z } from "zod";
import { contentSchema, extrasSchema } from "../src/content/schema.ts";

const read = (name: string): unknown => JSON.parse(readFileSync(new URL(`../src/content/${name}`, import.meta.url), "utf8"));

function check<T>(name: string, schema: z.ZodType<T>): T {
  const result = schema.safeParse(read(name));
  if (result.success) return result.data;
  console.error(`${name} has problems:\n` + z.prettifyError(result.error));
  process.exit(1);
}

const content = check("content.json", contentSchema);
const extras = check("extras.json", extrasSchema(content));

const problems = content.industries.flatMap((item) => item.areas.flatMap((area) => area.problems));
const shared = problems.filter((item) => item.sharedTool).length;

console.log(`content.json is valid: ${problems.length} problems, ${shared} use a shared tool.`);
console.log(`extras.json is valid: ${Object.keys(extras.needs).length} of ${problems.length} problems say what they need.`);
