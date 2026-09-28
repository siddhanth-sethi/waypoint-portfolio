// WordFill — inspired by Eric Cole's statement reveal: words fill from 18% to full ink as you scroll (brief §7.4B).
"use client";

import { useEffect, useRef, type ElementType } from "react";

type Props = { text: string; className?: string; as?: "p" | "h2" | "blockquote" };

export function WordFill({ text, className = "", as = "p" }: Props) {
  const Tag = as as ElementType;
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cleanup = () => {};
    let cancelled = false;

    // GSAP loads only when a WordFill exists, keeping it out of the initial bundle.
    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([{ gsap }, { ScrollTrigger }]) => {
        if (cancelled) return;
        gsap.registerPlugin(ScrollTrigger);
        const words = el.querySelectorAll<HTMLElement>("[data-word]");
        const ctx = gsap.context(() => {
          gsap.fromTo(
            words,
            { opacity: 0.18 },
            {
              opacity: 1,
              ease: "none",
              stagger: 0.1,
              scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: true },
            },
          );
        }, el);
        cleanup = () => ctx.revert();
      },
    );

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [text]);

  // Server-rendered at full ink: without JS (or with reduced motion) the statement is simply readable.
  const words = text.split(" ");
  return (
    <Tag ref={ref} className={className}>
      {/* Screen readers get the statement once, at full ink; the animated words are presentational. */}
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
