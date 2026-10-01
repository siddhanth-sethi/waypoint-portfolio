// Journey — "Journey Log" (brief §10.07): a vertical route with chamfered nodes. Main quests (roles,
// education) are large, side quests (clubs, milestones, certifications) small. Undated nodes show no date.
import { ChamferCard } from "@/components/hud/ChamferCard";
import { certifications } from "@/content/journey";
import type { Waypoint } from "@/content/waypoints";
import { journey } from "@/lib/content";
import { Section } from "./Section";

export function Journey({ waypoint }: { waypoint: Waypoint }) {
  return (
    <Section waypoint={waypoint}>
      <ol className="relative ml-2 lg:ml-0" data-scan="journey">
        <span
          aria-hidden="true"
          data-route=""
          className="bg-line-strong absolute top-2 bottom-2 left-0 w-px lg:left-[11rem]"
        />
        {journey.map((n) => (
          <li
            key={n.title + n.org}
            className="relative grid gap-3 pb-10 pl-8 lg:grid-cols-[11rem_1fr] lg:gap-10 lg:pl-0"
          >
            <span
              aria-hidden="true"
              data-node=""
              className={`absolute top-1.5 -left-[4px] size-[9px] rotate-45 lg:left-[calc(11rem-4px)] ${
                n.kind === "main" ? "bg-accent" : "border-text-muted bg-bg border"
              }`}
            />
            <p className="type-label text-text-muted lg:pt-0.5 lg:pr-8 lg:text-right">
              {n.when ?? ""}
            </p>
            {n.kind === "main" ? (
              <ChamferCard className="p-5 lg:ml-10 lg:max-w-3xl lg:p-6">
                <h3 className="type-h3">{n.title}</h3>
                <p className="type-label text-text-muted mt-1">{n.org}</p>
                {n.bullets.length > 0 && (
                  <ul className="mt-4 space-y-1.5 text-[15px] leading-snug">
                    {n.bullets.map((b) => (
                      <li key={b} className="flex gap-3">
                        <span aria-hidden="true" className="text-text-muted">
                          +
                        </span>
                        {b}
                      </li>
                    ))}
                  </ul>
                )}
                <p className="mt-4 flex flex-wrap gap-1.5">
                  {n.chips.map((c) => (
                    <span
                      key={c}
                      className="type-label border-line-strong text-text-muted border px-2 py-0.5"
                    >
                      {c}
                    </span>
                  ))}
                </p>
              </ChamferCard>
            ) : (
              <div className="lg:ml-10">
                <p className="text-text">
                  {n.title} <span className="text-text-muted">· {n.org}</span>
                </p>
                {n.bullets.map((b) => (
                  <p key={b} className="text-text-muted mt-1 text-sm">
                    {b}
                  </p>
                ))}
              </div>
            )}
          </li>
        ))}
        <li className="relative grid gap-3 pl-8 lg:grid-cols-[11rem_1fr] lg:gap-10 lg:pl-0">
          <span
            aria-hidden="true"
            data-node=""
            className="border-text-muted bg-bg absolute top-1.5 -left-[4px] size-[9px] rotate-45 border lg:left-[calc(11rem-4px)]"
          />
          <p className="type-label text-text-muted lg:pr-8 lg:text-right">Certifications</p>
          <ul className="space-y-1.5 lg:ml-10">
            {certifications.map((c) => (
              <li key={c.name}>
                <a href={c.href} target="_blank" rel="noreferrer" className="hover:text-accent">
                  {c.name} <span className="text-text-muted">· {c.issuer} ↗</span>
                </a>
              </li>
            ))}
          </ul>
        </li>
      </ol>
    </Section>
  );
}
