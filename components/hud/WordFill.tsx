// WordFill — inspired by Eric Cole's statement reveal: words fill from 18% to full ink as you scroll (brief §7.4B).
// Server-rendered at full ink; the lazy motion layer (components/experience) scrubs it, so this costs no
// initial JS (D-033). Screen readers get the sentence once; the word spans are presentational.
import type { ElementType } from "react";

type Props = { text: string; className?: string; as?: "p" | "h2" | "blockquote" };

export function WordFill({ text, className = "", as = "p" }: Props) {
  const Tag = as as ElementType;
  const words = text.split(" ");
  return (
    <Tag className={className} data-wordfill="">
      <span className="sr-only">{text}</span>
      {words.map((w, i) => (
        <span key={i} data-word="" aria-hidden="true">
          {w}
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </Tag>
  );
}
