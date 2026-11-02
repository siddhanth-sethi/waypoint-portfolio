// Section — shared anatomy for every section (brief §6.4): mono index, display heading
// with one hollow glyph, optional intro, then content. The section is a size container for fitted type.
import type { ReactNode } from "react";
import type { SectionMeta } from "@/content/sections";
import { DisplayHeading } from "@/components/hud/DisplayHeading";
import { SectionLabel } from "@/components/hud/SectionLabel";

type Props = {
  meta: SectionMeta;
  children: ReactNode;
  /** Replaces the section title as the heading text. */
  heading?: string;
  intro?: ReactNode;
  aside?: ReactNode;
  className?: string;
  /** A biome change: a soft atmosphere layer that wipes up from the bottom as it arrives (brief §7.4E). */
  atmosphere?: "night" | "vista";
};

export function Section({
  meta,
  children,
  heading,
  intro,
  aside,
  className = "",
  atmosphere,
}: Props) {
  return (
    <section
      id={meta.id}
      aria-labelledby={`${meta.id}-title`}
      className={`border-line @container relative scroll-mt-24 border-t py-20 lg:py-32 ${atmosphere ? "isolate" : ""} ${className}`}
    >
      {atmosphere && (
        <div aria-hidden="true" data-wipe="" className={`atmos atmos-${atmosphere}`} />
      )}
      <div className="flex flex-wrap items-start justify-between gap-6">
        <SectionLabel meta={meta} />
        {aside}
      </div>
      <DisplayHeading
        id={`${meta.id}-title`}
        text={heading ?? meta.title}
        hollow={meta.hollow}
        size="l"
        className="mt-6 max-w-[14ch]"
      />
      {intro && <div className="text-text-muted mt-8 max-w-2xl">{intro}</div>}
      <div className="mt-12 lg:mt-16">{children}</div>
    </section>
  );
}
