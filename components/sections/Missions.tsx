// Missions — the most important section (brief §10.03). Real architecture visuals now; the playable
// simulations replace them in Phase 5. Briefings show only real metrics and links (placeholders hidden).
import { ChamferButton } from "@/components/hud/ChamferButton";
import { ChamferCard } from "@/components/hud/ChamferCard";
import { GraphDiagram } from "@/components/visuals/GraphDiagram";
import { LogStreamDiagram } from "@/components/visuals/LogStreamDiagram";
import type { Waypoint } from "@/content/waypoints";
import { missions, type Mission } from "@/lib/content";
import { MissionIndex } from "./MissionIndex";
import { Section } from "./Section";

const visualFor: Record<string, (idPrefix: string) => React.ReactNode> = {
  logstream: (p) => <LogStreamDiagram idPrefix={`${p}ls-`} />,
  graphstl: (p) => <GraphDiagram idPrefix={`${p}gs-`} />,
};

function Visual({ m, prefix }: { m: Mission; prefix: string }) {
  return (
    <div>
      <p className="type-label text-text-muted mb-4">
        {m.codename} · {m.title}
      </p>
      {/* The motion layer replaces this diagram with the playable simulation (components/sims). */}
      <div data-sim={m.slug}>
        <div className="sim-static">{visualFor[m.slug]?.(prefix)}</div>
      </div>
    </div>
  );
}

export function Briefing({ m, headingLevel = 3 }: { m: Mission; headingLevel?: 3 | 4 }) {
  const H = `h${headingLevel}` as "h3" | "h4";
  return (
    <ChamferCard className="p-6">
      <dl className="grid gap-6 md:grid-cols-2">
        <div>
          <dt className="type-label text-text-muted">Objective</dt>
          <dd className="mt-2 text-[15px] leading-snug">{m.objective}</dd>
        </div>
        <div>
          <dt className="type-label text-text-muted">Loadout</dt>
          <dd className="mt-2 flex flex-wrap gap-1.5">
            {m.stack.map((s) => (
              <span key={s} className="type-label border-line-strong border px-2 py-1">
                {s}
              </span>
            ))}
          </dd>
        </div>
      </dl>
      {m.metrics.length > 0 && (
        <dl className="border-line mt-6 grid grid-cols-3 gap-4 border-t pt-5">
          {m.metrics.map((x) => (
            <div key={x.label}>
              <dd className="font-display text-3xl font-extrabold">{x.value}</dd>
              <dt className="type-label text-text-muted mt-1">{x.label}</dt>
            </div>
          ))}
        </dl>
      )}
      <H className="type-label text-text-muted mt-6">Objectives completed</H>
      <ul className="mt-3 space-y-2.5 text-[15px] leading-snug">
        {m.objectives.map((o) => (
          <li key={o} className="flex gap-3">
            <span aria-hidden="true" className="text-accent">
              ✓
            </span>
            {o}
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-wrap gap-2">
        <ChamferButton href={`/work/${m.slug}`} label="Case study" size="sm" arrow="up-right" />
        {m.links.repo && (
          <ChamferButton
            href={m.links.repo}
            label="GitHub"
            size="sm"
            variant="secondary"
            arrow="up-right"
          />
        )}
        {m.links.live && (
          <ChamferButton
            href={m.links.live}
            label="Live"
            size="sm"
            variant="secondary"
            arrow="up-right"
          />
        )}
      </div>
    </ChamferCard>
  );
}

export function Missions({ waypoint }: { waypoint: Waypoint }) {
  return (
    <Section waypoint={waypoint}>
      <MissionIndex
        rows={missions.map((m) => ({
          slug: m.slug,
          codename: m.codename,
          title: m.title,
          status: m.status === "shipped" ? "Shipped" : "In progress",
          year: m.year,
          stack: m.stack,
        }))}
        visuals={missions.map((m) => (
          <Visual key={m.slug} m={m} prefix="d-" />
        ))}
        visualsMobile={missions.map((m) => (
          <Visual key={m.slug} m={m} prefix="m-" />
        ))}
        briefings={missions.map((m) => (
          <Briefing key={m.slug} m={m} />
        ))}
      />
    </Section>
  );
}
