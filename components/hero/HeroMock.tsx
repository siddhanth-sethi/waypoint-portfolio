// HeroMock — waypoint 01 "The Vista", static (brief §10.01): IGLOO corners, KPR-scale name, one hero motion.
"use client";

import { useState } from "react";
import { ChamferButton } from "@/components/hud/ChamferButton";
import { StatusChip } from "@/components/hud/StatusChip";
import { hero } from "@/content/hero";
import { profile } from "@/content/profile";
import { RoleCycler } from "./RoleCycler";

export function HeroMock() {
  const [h, setH] = useState(0);
  const [first, last] = profile.name.toUpperCase().split(" ");

  return (
    <section
      id="origin"
      aria-label="Introduction"
      className="relative flex min-h-[calc(100dvh-2*var(--frame-inset)-var(--topbar-h)-96px)] flex-col justify-between gap-10"
    >
      {/* Top corners */}
      <div className="type-label flex items-start justify-between gap-8">
        <div className="text-text-muted space-y-1">
          {hero.corners.topLeft.map((l) => (
            <p key={l}>{l}</p>
          ))}
        </div>
        <div className="hidden text-right md:block">
          <p className="text-text-muted mb-2">{"////// Manifesto"}</p>
          {hero.corners.manifesto.map((l) => (
            <p key={l} className="text-text">
              {l}
            </p>
          ))}
        </div>
      </div>

      {/* Name + pitch. The column is a size container: the name is fitted to its width. */}
      <div className="@container relative w-full lg:max-w-[60%]">
        <StatusChip text={hero.status} className="mb-6" />
        <h1 className="type-display-xl">
          {first}
          <br />
          {last}
        </h1>
        <RoleCycler roles={hero.roleCycle} className="mt-6" />
        <p className="type-h3 mt-6 max-w-[34ch] font-normal">{hero.headlines[h]}</p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <ChamferButton
            label={hero.ctas.primary.label}
            href={hero.ctas.primary.href}
            arrow="up-right"
          />
          <ChamferButton
            label={hero.ctas.resume.label}
            href={hero.ctas.resume.href}
            variant="secondary"
            arrow="down"
            kbd="R"
          />
          <a
            href={hero.ctas.commissions.href}
            className="type-label text-text-muted hover:text-text ml-2 min-h-11 content-center"
          >
            {hero.ctas.commissions.label} →
          </a>
        </div>
      </div>

      {/* Bottom row */}
      <div className="type-label text-text-muted flex items-end justify-between gap-6">
        <p>{hero.corners.scrollPrompt}</p>
        <div
          role="group"
          aria-label="Headline option (Checkpoint 1)"
          className="flex items-center gap-1"
        >
          <span className="mr-2 hidden sm:inline">Headline</span>
          {hero.headlines.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-pressed={h === i}
              onClick={() => setH(i)}
              className={`grid size-11 cursor-pointer place-items-center ${h === i ? "text-text" : "hover:text-text"}`}
            >
              {h === i ? `[${i + 1}]` : i + 1}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
