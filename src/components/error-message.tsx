import { errorCopy } from "@/content/copy";

/** Plain links and buttons only, so it still works when other parts of the site have failed. */
export function ErrorMessage({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="page pt-10 pb-20 lg:pt-20">
      <h1 className="text-4xl">{errorCopy.title}</h1>
      <p className="mt-3 max-w-[34rem] text-lg text-ink-soft">{errorCopy.text}</p>
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        <button type="button" onClick={onRetry} className="button-solid">
          {errorCopy.retry}
        </button>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- a full reload clears the fault */}
        <a href="/" className="link inline-flex min-h-11 items-center">
          {errorCopy.home}
        </a>
      </div>
    </div>
  );
}
