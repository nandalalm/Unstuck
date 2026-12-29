/*
 * Every line of text on the site that does not come from content.json.
 * Keep lines short and plain. No new claims, results or numbers.
 * Totals are passed in, never typed here.
 */

export const siteCopy = {
  description: "Pick an industry, find a problem you recognise, and see the simplest fix for it.",
  skip: "Skip to the main content",
  mainNav: "Main",
  home: "home page",
  nav: { industries: "Industries", search: "Search", tools: "Reusable tools", ai: "What AI can do", about: "About" },
  menu: { open: "Menu", ai: "What AI can do", about: "About this site" },
  close: "Close",
  builtWith: "Built with Next.js",
};

export const homeCopy = {
  choose: "Choose an industry",
};

export const industryCopy = {
  description: (name: string) => `Common problems in ${name}, each with its simplest fix.`,
  change: "Change industry",
  needs: "What you need",
  sharedTool: "Shared tool:",
};

export const searchCopy = {
  label: "Search problems",
  submit: "Search",
  suggestions: "Suggestions",
  seeAll: "See all results",
  none: "No problems match",
};

export const problemsCopy = {
  title: "All problems",
  description: (total: number) => `Search all ${total} problems by word or industry.`,
  search: "Search",
  searchHelp: "Try a word such as stock or invoice.",
  industry: "Industry",
  allIndustries: "All industries",
  clear: "Clear search",
  count: (shown: number, total: number) => (shown === total ? `${total} problems` : `${shown} of ${total} problems`),
  noneTitle: "No problems match",
  noneText: "Try a shorter word, or clear the search.",
};

export const toolsCopy = {
  title: "Reusable tools",
  description: "Tools that are built once, then adapted for each company.",
  heading: "Build once, use again",
  intro: "We build one working version first. Then we adapt it for each company.",
  summary: (industries: number) => `Suits ${industries} ${industries === 1 ? "industry" : "industries"}`,
};

export const aiCopy = {
  title: "What AI can do",
  description: "The jobs AI can do in a business, with an example from each industry.",
  intro: "AI does the reading, sorting and first draft. A person checks the result.",
  summary: (count: number) => `${count} ${count === 1 ? "example" : "examples"}`,
  ask: "Answer questions about the business",
  askNote: "The owner types a question and gets an answer from the company’s own records.",
};

export const aboutCopy = {
  title: "About this site",
  description: "What this site is based on, the rules behind it, and how to get in touch.",
  basis: "What this is based on",
  rules: "The rules behind every suggestion",
  contact: "Get in touch",
  email: "Email",
  linkedin: "LinkedIn",
  portfolio: "Portfolio",
  github: "GitHub",
};

export const notFoundCopy = {
  title: "Page not found",
  heading: "Looks like you’re stuck",
  text: "This page does not exist.",
  home: "Go to home",
  search: "Search problems",
};

export const errorCopy = {
  title: "Sorry, something went wrong",
  text: "Try again. If it keeps happening, go back to the home page.",
  retry: "Try again",
  home: "Go to the home page",
};

export const imageCopy = {
  industry: "Common problems, each with its simplest fix",
};
