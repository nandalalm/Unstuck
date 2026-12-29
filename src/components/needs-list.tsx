export function NeedsList({ needs }: { needs: readonly string[] }) {
  return (
    <ul className="space-y-1.5">
      {needs.map((need) => (
        <li key={need} className="grid grid-cols-[0.375rem_1fr] gap-x-2.5">
          <span aria-hidden="true" className="mt-[0.5625rem] size-1.5 rounded-full bg-current" />
          {need}
        </li>
      ))}
    </ul>
  );
}
