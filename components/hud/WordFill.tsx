// WordFill — inspired by Eric Cole's statement reveal: words fill from 18% to full ink as you scroll (brief §7.4B).
// Server-rendered at full ink; the lazy motion layer (components/experience) scrubs it, so this costs no
// initial JS (D-033). Screen readers get the sentence once; the word spans are presentational.

type Props = { text: string; className?: string; as?: "p" | "h2" | "blockquote" };

export function WordFill({ text, className = "", as = "p" }: Props) {
  const Tag = as as "div"; // see lib/tags.ts
  const words = text.split(" ");
  return (
    <Tag className={className} data-wordfill="" data-scan="statement">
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
