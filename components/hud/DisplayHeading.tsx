// DisplayHeading — KPR-scale wide type with our signature: one glyph drawn as a hollow 1px outline until read.
import type { HtmlTag } from "@/lib/tags";

type Props = {
  text: string;
  /** Index of the glyph to render hollow ("unscanned"). */
  hollow?: number;
  filled?: boolean;
  as?: HtmlTag;
  size?: "xl" | "l" | "h2";
  className?: string;
  id?: string;
};

const sizes = { xl: "type-display-xl", l: "type-display-l", h2: "type-h2" } as const;

export function DisplayHeading({
  id,
  text,
  hollow,
  filled = false,
  as = "h2",
  size = "l",
  className = "",
}: Props) {
  const Tag = as as "div"; // see lib/tags.ts
  const i = hollow ?? -1;
  return (
    <Tag id={id} className={`${sizes[size]} ${className}`}>
      {i >= 0 && i < text.length ? (
        <>
          {text.slice(0, i)}
          <span className="glyph-hollow" data-filled={filled}>
            {text[i]}
          </span>
          {text.slice(i + 1)}
        </>
      ) : (
        text
      )}
    </Tag>
  );
}
