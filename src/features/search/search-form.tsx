"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type KeyboardEvent, type MouseEvent, type SubmitEvent } from "react";
import { SearchIcon } from "@/components/icons";
import { searchCopy } from "@/content/copy";
import type { SearchProblem } from "./match";
import { loadProblems, suggest } from "./suggest";

const resultsHref = (query: string) => (query ? `/problems?${new URLSearchParams({ q: query })}` : "/problems");

/** Suggests industries and problems while typing. Without JavaScript it still sends the words to /problems. */
export function SearchForm({ id }: { id: string }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [problems, setProblems] = useState<SearchProblem[] | null>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const shown = open && problems !== null && query !== "";
  const found = shown ? suggest(problems, query) : [];
  const options = found.length > 0 ? [...found, { href: resultsHref(query), title: searchCopy.seeAll }] : [];
  const optionId = (index: number) => `${id}-option-${index}`;

  function read() {
    setQuery(inputRef.current?.value.trim() ?? "");
    setOpen(true);
    setActive(-1);
    if (!problems) loadProblems().then(setProblems, () => {});
  }

  function finish() {
    setOpen(false);
    if (!inputRef.current) return;
    inputRef.current.value = "";
    inputRef.current.blur();
  }

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    router.push(resultsHref(inputRef.current?.value.trim() ?? ""));
    finish();
  }

  function onKeyDown(event: KeyboardEvent) {
    if (!shown || event.nativeEvent.isComposing) return;
    if (event.key === "Escape") {
      // The browser would also empty the field.
      event.preventDefault();
      setOpen(false);
    } else if (event.key === "Enter" && active >= 0) {
      event.preventDefault();
      document.getElementById(optionId(active))?.click();
    } else if ((event.key === "ArrowDown" || event.key === "ArrowUp") && options.length > 0) {
      event.preventDefault();
      // One step before the first option is the field itself.
      const places = options.length + 1;
      setActive(((active + 1 + (event.key === "ArrowDown" ? 1 : -1) + places) % places) - 1);
    }
  }

  function choose(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    const { pathname, hash, href } = event.currentTarget;
    finish();
    if (!hash || pathname !== window.location.pathname) return;
    // Next.js does not announce a new problem on the page that is already open.
    event.preventDefault();
    window.history.pushState(null, "", href);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "instant" }));
  }

  return (
    <form role="search" action="/problems" onSubmit={submit} className="relative w-full">
      <label htmlFor={id} className="sr-only">
        {searchCopy.label}
      </label>
      <div className="search-box">
        <input
          ref={inputRef}
          id={id}
          name="q"
          type="search"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={options.length > 0}
          aria-controls={options.length > 0 ? `${id}-options` : undefined}
          aria-activedescendant={active >= 0 ? optionId(active) : undefined}
          enterKeyHint="search"
          autoComplete="off"
          placeholder={searchCopy.label}
          onFocus={read}
          onInput={read}
          onBlur={() => setOpen(false)}
          onKeyDown={onKeyDown}
          className="min-h-11 min-w-0 flex-1 bg-transparent pl-4 outline-none placeholder:text-forest-soft"
        />
        <button
          type="submit"
          className="inline-flex size-11 items-center justify-center rounded-xl text-forest-soft hover:text-oat"
        >
          <SearchIcon />
          <span className="sr-only">{searchCopy.submit}</span>
        </button>
      </div>
      {shown && (
        // Pressing inside must not take the focus from the field, or the list would close first.
        <div onMouseDown={(event) => event.preventDefault()} className="suggestions absolute top-full left-0 z-10 mt-2 w-[30rem] overflow-hidden rounded-2xl bg-oat py-2 text-ink">
          {options.length > 0 ? (
            <div role="listbox" id={`${id}-options`} aria-label={searchCopy.suggestions}>
              {options.map(({ href, title, detail }: { href: string; title: string; detail?: string }, index) => (
                <Link
                  key={href}
                  id={optionId(index)}
                  role="option"
                  aria-selected={index === active}
                  tabIndex={-1}
                  href={href}
                  prefetch={false}
                  onClick={choose}
                  onMouseMove={() => setActive(index)}
                  className={`flex min-h-11 flex-col justify-center px-4 py-2 ${index === active ? "bg-sage" : ""} ${
                    detail ? "" : "font-semibold text-forest"
                  }`}
                >
                  <span>{title}</span>
                  {detail && <span className="text-sm text-ink-soft">{detail}</span>}
                </Link>
              ))}
            </div>
          ) : (
            <p className="px-4 py-2 text-ink-soft">{searchCopy.none}</p>
          )}
          <p role="status" className="sr-only">
            {options.length > 0 ? `${searchCopy.suggestions}: ${found.length}` : searchCopy.none}
          </p>
        </div>
      )}
    </form>
  );
}
