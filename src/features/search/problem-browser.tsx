"use client";

import Link from "next/link";
import { memo, Suspense, useDeferredValue, useMemo, useRef, useState } from "react";
import { ProblemItem } from "@/components/problem-item";
import { problemsCopy } from "@/content/copy";
import type { Option, ProblemView } from "@/content/view";
import { MarkedText } from "./marked-text";
import { matches, toSearchable, toTerms } from "./match";
import { UrlSync } from "./url-sync";

type Filters = { q: string; industry: string };
type Props = { problems: ProblemView[]; industries: Option[] };

const noFilters: Filters = { q: "", industry: "" };

function toSearch(filters: Filters) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) if (value.trim()) params.set(key, value.trim());
  return params.toString();
}

const filled = (filters: Partial<Filters>) => Object.fromEntries(Object.entries(filters).filter(([, value]) => value));

/** What the visitor typed or chose while the page was still loading. React would otherwise discard it. */
function readForm(): Partial<Filters> {
  if (typeof document === "undefined") return {};
  const form = document.querySelector<HTMLFormElement>("#problem-filters");
  return form ? Object.fromEntries(Array.from(new FormData(form), ([key, value]) => [key, String(value)])) : {};
}

export function ProblemBrowser({ problems, industries }: Props) {
  const [early] = useState(readForm);
  const [filters, setFilters] = useState(noFilters);
  const written = useRef<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const searchable = useMemo(() => problems.map(toSearchable), [problems]);
  const shown = useDeferredValue(filters);
  const terms = useMemo(() => toTerms(shown.q), [shown.q]);
  const results = useMemo(
    () =>
      searchable
        .filter((item) => (!shown.industry || item.problem.industry.slug === shown.industry) && matches(item, terms))
        .map((item) => item.problem),
    [searchable, shown, terms],
  );

  function write(next: Filters) {
    clearTimeout(timer.current);
    const search = toSearch(next);
    if (search === new URLSearchParams(window.location.search).toString()) return;
    written.current = search;
    window.history.replaceState(null, "", search ? `/problems?${search}` : "/problems");
  }

  function change(part: Partial<Filters>) {
    const next = { ...filters, ...part };
    setFilters(next);
    clearTimeout(timer.current);
    // Browsers limit how often the address may change, so typing waits for a pause.
    if ("q" in part) timer.current = setTimeout(() => write(next), 300);
    else write(next);
  }

  function readUrl() {
    const params = new URLSearchParams(window.location.search);
    const search = params.toString();
    if (search === written.current) return;
    const isFirst = written.current === null;
    written.current = search;
    clearTimeout(timer.current);
    const next = {
      q: params.get("q") ?? "",
      industry: industries.find((option) => option.id === params.get("industry"))?.id ?? "",
      ...(isFirst && { ...filled(early), ...filled(filters) }),
    };
    setFilters(next);
    if (isFirst) write(next);
  }

  function clear() {
    clearTimeout(timer.current);
    setFilters(noFilters);
    write(noFilters);
    document.getElementById("search")?.focus();
  }

  const isFiltered = Object.values(filters).some(Boolean);

  return (
    <>
      <Suspense fallback={null}>
        <UrlSync onChange={readUrl} />
      </Suspense>

      <form
        id="problem-filters"
        role="search"
        action="/problems"
        onSubmit={(event) => {
          event.preventDefault();
          write(filters);
        }}
        className="mt-6 grid gap-4 sm:grid-cols-[2fr_1fr] lg:mt-10"
      >
        <div>
          <label htmlFor="search" className="font-semibold">
            {problemsCopy.search}
          </label>
          <input
            id="search"
            name="q"
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            aria-describedby="search-help"
            value={filters.q}
            onChange={(event) => change({ q: event.target.value })}
            onBlur={() => write(filters)}
            className="field mt-1 w-full"
          />
          <p id="search-help" className="mt-1 text-sm text-ink-soft">
            {problemsCopy.searchHelp}
          </p>
        </div>
        <Select
          label={problemsCopy.industry}
          name="industry"
          all={problemsCopy.allIndustries}
          options={industries}
          value={filters.industry}
          onChange={(industry) => change({ industry })}
        />
      </form>

      <div className="mt-2 flex min-h-11 flex-wrap items-center gap-x-6 border-b border-line">
        <p role="status" className="py-2 font-semibold tabular-nums">
          {problemsCopy.count(results.length, problems.length)}
        </p>
        {isFiltered && (
          <button type="button" onClick={clear} className="link min-h-11">
            {problemsCopy.clear}
          </button>
        )}
      </div>

      {results.length === 0 ? (
        <div className="py-10">
          <h2 className="text-xl">{problemsCopy.noneTitle}</h2>
          <p className="mt-2 text-ink-soft">{problemsCopy.noneText}</p>
          <button type="button" onClick={clear} className="button-line mt-4">
            {problemsCopy.clear}
          </button>
        </div>
      ) : (
        <Results results={results} industries={industries} terms={terms} />
      )}
    </>
  );
}

const Results = memo(function Results({ results, industries, terms }: { results: ProblemView[]; industries: Option[]; terms: string[] }) {
  const format = (text: string) => (terms.length ? <MarkedText text={text} terms={terms} /> : text);

  return (
    <div>
      {industries.map((industry) => {
        const own = results.filter((problem) => problem.industry.slug === industry.id);
        if (own.length === 0) return null;
        return (
          <section key={industry.id} aria-labelledby={`${industry.id}-title`} className="pt-8 lg:pt-12">
            <h2 id={`${industry.id}-title`} className="border-b border-line text-xl">
              <Link href={`/${industry.id}`} prefetch={false} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">
                {format(industry.name)}
              </Link>
            </h2>
            <ul>
              {own.map((problem) => (
                <ProblemItem key={problem.id} problem={problem} format={format} />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
});

type SelectProps = {
  label: string;
  name: string;
  all: string;
  options: Option[];
  value: string;
  onChange: (value: string) => void;
};

function Select({ label, name, all, options, value, onChange }: SelectProps) {
  return (
    <div className="min-w-0">
      <label htmlFor={`filter-${name}`} className="font-semibold">
        {label}
      </label>
      <select
        id={`filter-${name}`}
        name={name}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`field mt-1 w-full text-ellipsis ${value ? "border-forest font-semibold" : ""}`}
      >
        <option value="">{all}</option>
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.name}
          </option>
        ))}
      </select>
    </div>
  );
}
