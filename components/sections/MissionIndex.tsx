// MissionIndex — inspired by Eric Cole's split index: numbered list left, sticky chamfered viewport right
// that cross-fades (1.05 → 1) on change; a [COLUMN] [LIST] toggle for a compact table. Mobile gets stacked cards.
"use client";

import { useState, type ReactNode } from "react";
import { ScrambleText } from "@/components/hud/ScrambleText";

export type MissionRow = {
  slug: string;
  codename: string;
  title: string;
  status: string;
  year?: string;
  stack: string[];
};

type Props = {
  rows: MissionRow[];
  /** Server-rendered per mission: the visual and the briefing card. */
  visuals: ReactNode[];
  /** Same visuals with distinct SVG ids, for the stacked mobile layout. */
  visualsMobile: ReactNode[];
  briefings: ReactNode[];
};

export function MissionIndex({ rows, visuals, visualsMobile, briefings }: Props) {
  const [active, setActive] = useState(0);
  const [view, setView] = useState<"column" | "list">("column");

  return (
    <div>
      <div role="group" aria-label="View" className="type-label mb-8 hidden gap-2 lg:flex">
        {(["column", "list"] as const).map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={view === v}
            onClick={() => setView(v)}
            className={`min-h-9 cursor-pointer px-2.5 transition-colors ${view === v ? "bg-text text-bg" : "text-text-muted hover:text-text"}`}
          >
            [{v}]
          </button>
        ))}
      </div>

      {/* Desktop */}
      <div className="hidden lg:block">
        {view === "column" ? (
          <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-12">
            <ol className="self-start" aria-label="Missions">
              {rows.map((r, i) => {
                const on = i === active;
                return (
                  <li key={r.slug}>
                    <button
                      type="button"
                      aria-current={on ? "true" : undefined}
                      onClick={() => setActive(i)}
                      onMouseEnter={() => setActive(i)}
                      onFocus={() => setActive(i)}
                      className="group relative w-full cursor-pointer py-5 text-left"
                    >
                      <span className="flex items-baseline gap-5">
                        <span className="type-label text-text-muted">
                          {String(i + 1).padStart(3, "0")}
                        </span>
                        <span
                          className={`font-display text-2xl font-extrabold uppercase ${on ? "text-text" : "text-text-muted group-hover:text-text"}`}
                        >
                          {on ? (
                            <ScrambleText text={r.codename} trigger="mount" key={`on-${r.slug}`} />
                          ) : (
                            r.codename
                          )}
                        </span>
                      </span>
                      <span className="type-label text-text-muted mt-3 flex flex-wrap gap-x-3 gap-y-1 pl-[3.25rem]">
                        <span className={on ? "text-accent" : ""}>● {r.status}</span>
                        {r.year && <span>{r.year}</span>}
                        <span>{r.stack.slice(0, 3).join(" · ")}</span>
                      </span>
                      <span
                        aria-hidden="true"
                        className={`bg-line-strong absolute bottom-0 left-0 h-px transition-[width] duration-500 ease-(--ease-out) ${on ? "bg-text w-full" : "w-2/3"}`}
                      />
                    </button>
                  </li>
                );
              })}
            </ol>

            <div className="sticky top-28 self-start">
              <div className="chamfer p-6 [--cut:16px]">
                <span aria-hidden="true" className="chamfer-bg bg-bg-elev" />
                {visuals.map((v, i) => (
                  <div
                    key={rows[i].slug}
                    hidden={i !== active}
                    className="animate-[mission-in_0.3s_var(--ease-out)]"
                  >
                    {v}
                  </div>
                ))}
              </div>
              <div className="mt-4">
                {briefings.map((b, i) => (
                  <div key={rows[i].slug} hidden={i !== active}>
                    {b}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <table className="w-full border-collapse text-left">
            <thead className="type-label text-text-muted">
              <tr className="border-line-strong border-b">
                <th className="py-3 font-normal">No.</th>
                <th className="py-3 font-normal">Mission</th>
                <th className="py-3 font-normal">Status</th>
                <th className="py-3 font-normal">Stack</th>
                <th className="py-3 font-normal">
                  <span className="sr-only">Case study</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={r.slug} className="border-line border-b">
                  <td className="type-label text-text-muted py-4">
                    {String(i + 1).padStart(3, "0")}
                  </td>
                  <td className="py-4">
                    <span className="font-display font-extrabold uppercase">{r.codename}</span>
                    <span className="text-text-muted ml-3 text-sm">{r.title}</span>
                  </td>
                  <td className="type-label py-4">● {r.status}</td>
                  <td className="type-label text-text-muted py-4">{r.stack.join(" · ")}</td>
                  <td className="type-label py-4 text-right">
                    <a href={`/work/${r.slug}`} className="hover:text-accent">
                      Case study ↗
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Mobile / tablet: stacked cards */}
      <ol className="space-y-10 lg:hidden" aria-label="Missions">
        {rows.map((r, i) => (
          <li key={r.slug}>
            <p className="type-label text-text-muted flex gap-3">
              <span>{String(i + 1).padStart(3, "0")}</span>
              <span className="text-accent">● {r.status}</span>
              {r.year && <span>{r.year}</span>}
            </p>
            <h3 className="font-display mt-2 text-3xl font-extrabold uppercase">{r.codename}</h3>
            <div className="chamfer mt-5 p-4 [--cut:14px]">
              <span aria-hidden="true" className="chamfer-bg bg-bg-elev" />
              {visualsMobile[i]}
            </div>
            <div className="mt-3">{briefings[i]}</div>
          </li>
        ))}
      </ol>
    </div>
  );
}
