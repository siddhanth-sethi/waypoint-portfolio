// Brackets — inspired by IGLOO's [ X / Twitter ] selector. Corner brackets for focus, selection and scan.
import type { HtmlTag } from "@/lib/tags";
import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  as?: HtmlTag;
  /** `idle` shows brackets on hover/focus-within only; `active` always shows them. */
  state?: "idle" | "active";
  size?: number;
  color?: string;
  className?: string;
};

export function Brackets({
  children,
  as = "span",
  state = "active",
  size = 10,
  color,
  className = "",
}: Props) {
  const Tag = as as "div"; // see lib/tags.ts
  const style = {
    "--bracket-size": `${size}px`,
    ...(color ? { "--bracket-color": color } : {}),
  } as React.CSSProperties;
  return (
    <Tag className={`brackets ${className}`} data-state={state} style={style}>
      {children}
      <span aria-hidden="true" className="bracket bracket-tl" />
      <span aria-hidden="true" className="bracket bracket-tr" />
      <span aria-hidden="true" className="bracket bracket-bl" />
      <span aria-hidden="true" className="bracket bracket-br" />
    </Tag>
  );
}
