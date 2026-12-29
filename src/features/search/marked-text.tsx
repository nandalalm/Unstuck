import { splitMatches } from "./match";

export function MarkedText({ text, terms }: { text: string; terms: string[] }) {
  return splitMatches(text, terms).map((piece, index) =>
    piece.match ? (
      <mark key={index} className="bg-forest-soft text-ink">
        {piece.text}
      </mark>
    ) : (
      piece.text
    ),
  );
}
