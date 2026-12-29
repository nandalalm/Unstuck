import type { ReactNode } from "react";

export function PageTitle({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="pt-8 lg:pt-14">
      <h1 className="text-4xl">{title}</h1>
      {children && <p className="mt-3 max-w-[38rem] text-lg text-ink-soft lg:text-xl">{children}</p>}
    </div>
  );
}
