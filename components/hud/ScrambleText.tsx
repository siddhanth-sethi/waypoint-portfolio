// ScrambleText — inspired by IGLOO's HUD decode. Mono labels, nav, buttons, stats and indices only; never body text.
"use client";

import type { HtmlTag } from "@/lib/tags";
import { useEffect, useRef } from "react";
import { useInViewOnce } from "@/lib/hooks";
import { useScramble } from "./useScramble";

type Props = {
  text: string;
  as?: HtmlTag;
  className?: string;
  /** `inView` decodes on first reveal; `mount` on hydration; `none` only when `replay` changes. */
  trigger?: "inView" | "mount" | "none";
  /** Change this value to replay (e.g. a hover counter from the parent). */
  replay?: number;
};

export function ScrambleText({ text, as = "span", className, trigger = "inView", replay }: Props) {
  const Tag = as as "div"; // see lib/tags.ts
  const ref = useRef<HTMLElement>(null);
  const inView = useInViewOnce(ref);
  const { display, play } = useScramble(text);

  useEffect(() => {
    if (trigger === "mount" || (trigger === "inView" && inView)) play();
  }, [trigger, inView, play]);

  useEffect(() => {
    if (replay) play();
  }, [replay, play]);

  return (
    <Tag ref={ref as React.RefObject<HTMLDivElement | null>} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{display}</span>
    </Tag>
  );
}
