import type { ProblemView } from "@/content/view";

/** Lower case without accents, keeping the same length so positions still line up. */
const fold = (text: string) =>
  text.replace(/[^\x00-\x7f]/g, (letter) => letter.normalize("NFD").charAt(0)).toLowerCase();

export const toTerms = (query: string) => fold(query).split(/\s+/).filter(Boolean);

const isWordCharacter = (character: string | undefined) => character !== undefined && /[a-z0-9]/.test(character);

/** Finds a term only at the start of a word, so "rent" does not match "different". */
function findAtWordStart(folded: string, term: string, from = 0): number {
  const index = folded.indexOf(term, from);
  if (index === -1 || !isWordCharacter(folded[index - 1])) return index;
  return findAtWordStart(folded, term, index + 1);
}

const matchesNumber = (id: string, term: string) => id === term || id.startsWith(term.endsWith(".") ? term : `${term}.`);

/** The part of a problem that search looks at. */
export type SearchProblem = Pick<ProblemView, "id" | "problem" | "solution" | "industry" | "area">;
type Searchable<T extends SearchProblem> = { problem: T; text: string };

export const toSearchable = <T extends SearchProblem>(problem: T): Searchable<T> => ({
  problem,
  text: fold([problem.problem, problem.solution, problem.industry.name, problem.area].join("\n")),
});

export const matches = ({ problem, text }: Searchable<SearchProblem>, terms: string[]) =>
  terms.every((term) => matchesNumber(problem.id, term) || findAtWordStart(text, term) !== -1);

/** True when every term starts a word in the text. */
export const contains = (text: string, terms: string[]) => {
  const folded = fold(text);
  return terms.every((term) => findAtWordStart(folded, term) !== -1);
};

/** Splits text into plain and matching pieces. */
export function splitMatches(text: string, terms: string[]) {
  const folded = fold(text);
  const marked = new Array<boolean>(text.length).fill(false);
  for (const term of terms) {
    for (let at = findAtWordStart(folded, term); at !== -1; at = findAtWordStart(folded, term, at + term.length)) {
      marked.fill(true, at, at + term.length);
    }
  }

  const pieces: { text: string; match: boolean }[] = [];
  marked.forEach((match, index) => {
    const last = pieces.at(-1);
    if (last?.match === match) last.text += text.charAt(index);
    else pieces.push({ text: text.charAt(index), match });
  });
  return pieces;
}
