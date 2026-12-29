"use client";

import { useSearchParams } from "next/navigation";
import { useEffectEvent, useLayoutEffect } from "react";

/** Reports the address after every navigation. Kept apart so the page around it can be pre-built. */
export function UrlSync({ onChange }: { onChange: (search: string) => void }) {
  const search = useSearchParams().toString();
  const report = useEffectEvent(onChange);

  useLayoutEffect(() => report(search), [search]);

  return null;
}
