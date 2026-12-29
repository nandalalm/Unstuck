import type { SolutionTypeId } from "@/content/schema";

export function TypeLabel({ type, name }: { type: SolutionTypeId; name: string }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm whitespace-nowrap">
      <span data-type={type} className="type-fill size-3 shrink-0 rounded-sm" />
      {name}
    </span>
  );
}
