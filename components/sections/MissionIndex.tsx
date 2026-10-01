// MissionIndex — inspired by Eric Cole's split index: numbered list left, sticky chamfered viewport right,
// [COLUMN] [LIST] toggle; stacked cards on mobile. Pure HTML + CSS (radio inputs and :has(), see
// globals.css "mission index"), so it works with no JS and costs no bundle. The motion layer adds
// hover-to-select and the title scramble (D-033).
import type { ReactNode } from "react";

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
  visuals: ReactNode[];
  visualsMobile: ReactNode[];
  briefings: ReactNode[];
};

const pad = (i: number) => String(i + 1).padStart(3, "0");

export function MissionIndex({ rows, visuals, visualsMobile, briefings }: Props) {
  return (
    <div className="mi" data-scan="missions">
      <fieldset className="type-label mb-8 hidden gap-2 lg:flex">
        <legend className="sr-only">View</legend>
        {(["column", "list"] as const).map((v) => (
          <label
            key={v}
            className="mi-view-opt min-h-9 cursor-pointer content-center px-2.5 transition-colors"
          >
            <input
              type="radio"
              name="mi-view"
              value={v}
              id={`mi-view-${v}`}
              defaultChecked={v === "column"}
              className="sr-only"
            />
            [{v}]
          </label>
        ))}
      </fieldset>

      {/* Desktop · column view */}
      <div className="mi-column hidden grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-12 lg:grid">
        <fieldset className="self-start">
          <legend className="sr-only">Missions</legend>
          {rows.map((r, i) => (
            <label
              key={r.slug}
              className="mi-row group relative block w-full cursor-pointer py-5"
              data-mi={i}
            >
              <input
                type="radio"
                name="mi"
                value={r.slug}
                defaultChecked={i === 0}
                className="sr-only"
              />
              <span className="flex items-baseline gap-5">
                <span className="type-label text-text-muted">{pad(i)}</span>
                <span className="mi-name font-display text-text-muted group-hover:text-text text-2xl font-extrabold uppercase">
                  {r.codename}
                </span>
              </span>
              <span className="type-label text-text-muted mt-3 flex flex-wrap gap-x-3 gap-y-1 pl-[3.25rem]">
                <span className="mi-status">● {r.status}</span>
                {r.year && <span>{r.year}</span>}
                <span>{r.stack.slice(0, 3).join(" · ")}</span>
              </span>
              <span
                aria-hidden="true"
                className="mi-rule bg-line-strong absolute bottom-0 left-0 h-px w-2/3"
              />
            </label>
          ))}
        </fieldset>

        <div className="sticky top-28 self-start">
          <div className="chamfer p-6 [--cut:16px]">
            <span aria-hidden="true" className="chamfer-bg bg-bg-elev" />
            {visuals.map((v, i) => (
              <div key={rows[i].slug} className="mi-pane" data-mi={i}>
                {v}
              </div>
            ))}
          </div>
          <div className="mt-4">
            {briefings.map((b, i) => (
              <div key={rows[i].slug} className="mi-pane" data-mi={i}>
                {b}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Desktop · list view */}
      <table className="mi-list hidden w-full border-collapse text-left">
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
              <td className="type-label text-text-muted py-4">{pad(i)}</td>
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

      {/* Mobile / tablet: stacked cards (fan in on enter via the motion layer) */}
      <ol className="space-y-10 lg:hidden" aria-label="Missions" data-fan="">
        {rows.map((r, i) => (
          <li key={r.slug} data-fan-item="">
            <p className="type-label text-text-muted flex gap-3">
              <span>{pad(i)}</span>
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
