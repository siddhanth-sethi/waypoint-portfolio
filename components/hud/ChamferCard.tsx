// ChamferCard — inspired by KPR's folder-cut cards; 1px chamfered outline, solid or glass body.
import type { HtmlTag } from "@/lib/tags";
import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  as?: HtmlTag;
  surface?: "elev" | "glass" | "none";
  cut?: number;
  className?: string;
  interactive?: boolean;
  /** Scan Mode registry key (content/scanRegistry.ts). */
  scan?: string;
};

export function ChamferCard({
  children,
  as = "div",
  surface = "elev",
  cut = 14,
  className = "",
  interactive = false,
  scan,
}: Props) {
  const Tag = as as "div"; // see lib/tags.ts
  const bg = surface === "elev" ? "bg-bg-elev" : surface === "glass" ? "glass" : "";
  return (
    <Tag
      data-scan={scan}
      className={`chamfer ${
        interactive
          ? "transition-[--chamfer-border] hover:[--chamfer-border:var(--text-muted)]"
          : ""
      } ${className}`}
      style={{ "--cut": `${cut}px` } as React.CSSProperties}
    >
      <span aria-hidden="true" className={`chamfer-bg ${bg}`} />
      {children}
    </Tag>
  );
}
