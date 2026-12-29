"use client";

import Link from "next/link";
import { useState } from "react";
import { industryCopy, siteCopy } from "@/content/copy";
import { CheckIcon, CloseIcon } from "./icons";
import { IndustryIcon } from "./industry-icon";
import { Modal } from "./modal";
import { Opening } from "./opening";
import { useSheetDrag } from "./use-sheet-drag";

type Props = { current: string; industries: { slug: string; name: string }[] };

/** Moves to another industry without going back to the home page. */
export function ChangeIndustry({ current, industries }: Props) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const drag = useSheetDrag(close);

  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)} className="button-line min-h-11 px-4 text-sm">
        {industryCopy.change}
      </button>
      <Modal
        open={open}
        onClose={close}
        titleId="change-industry-title"
        className="sheet mt-auto mb-0 max-h-[85dvh] w-full max-w-none rounded-t-2xl lg:m-auto lg:max-w-3xl lg:rounded-2xl"
      >
        <div className="flex max-h-[85dvh] flex-col px-4 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))] md:px-8">
          <div {...drag} className="flex min-h-14 shrink-0 touch-none items-center justify-between border-b border-line select-none lg:touch-auto">
            <h2 id="change-industry-title" className="text-xl">
              {industryCopy.change}
            </h2>
            <button
              type="button"
              onClick={close}
              aria-label={siteCopy.close}
              className="-mr-3.5 inline-flex size-11 items-center justify-center rounded-lg active:bg-forest-soft"
            >
              <CloseIcon />
            </button>
          </div>
          <ul className="scroll-area -mx-4 px-4 md:-mx-8 md:px-8 lg:grid lg:grid-cols-2 lg:gap-x-8">
            {industries.map(({ slug, name }) => (
              <li key={slug} className="border-b border-line">
                <Link
                  href={`/${slug}`}
                  aria-current={slug === current ? "page" : undefined}
                  onClick={slug === current ? close : undefined}
                  className={`flex min-h-13 items-center gap-3 -outline-offset-4 hover:bg-sage active:bg-forest-soft ${slug === current ? "font-semibold text-forest" : ""}`}
                >
                  <IndustryIcon slug={slug} className="size-6" />
                  <span className="mr-auto">{name}</span>
                  {slug === current && <CheckIcon />}
                  <Opening title={name} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Modal>
    </>
  );
}
