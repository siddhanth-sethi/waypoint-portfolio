// Work — the most important section (brief §10.03), inspired by Eric Cole's split index: each project's
// real architecture, replaced by its playable simulation when JS runs. Cards show only real metrics and
// links (placeholders hidden).
import { ChamferButton } from "@/components/hud/ChamferButton";
import { ChamferCard } from "@/components/hud/ChamferCard";
import { ArchDiagram } from "@/components/visuals/ArchDiagram";
import { GraphDiagram } from "@/components/visuals/GraphDiagram";
import type { SectionMeta } from "@/content/sections";
import { projects, type Project } from "@/lib/content";
import { ProjectIndex } from "./ProjectIndex";
import { Section } from "./Section";

/** The static picture each simulation replaces: LogPort's pipeline, GraphSTL's example graph. */
export function SimFallback({ p, prefix = "" }: { p: Project; prefix?: string }) {
  return p.slug === "graphstl" ? (
    <GraphDiagram idPrefix={`${prefix}gs-`} />
  ) : (
    <ArchDiagram
      diagram={p.caseStudy.diagram}
      idPrefix={`${prefix}${p.slug}-`}
      label={`${p.name} simulation, static view`}
    />
  );
}

function Visual({ p, prefix }: { p: Project; prefix: string }) {
  return (
    <div>
      <p className="type-label text-text-muted mb-4">
        {p.name} · {p.title}
      </p>
      {/* The motion layer replaces this diagram with the playable simulation (components/sims). */}
      <div data-sim={p.slug}>
        <div className="sim-static">
          <SimFallback p={p} prefix={prefix} />
        </div>
      </div>
    </div>
  );
}

export function ProjectCard({ p, headingLevel = 3 }: { p: Project; headingLevel?: 3 | 4 }) {
  const H = `h${headingLevel}` as "h3" | "h4";
  return (
    <ChamferCard className="p-6">
      <dl className="grid gap-6 md:grid-cols-2">
        <div>
          <dt className="type-label text-text-muted">Problem</dt>
          <dd className="mt-2 text-[15px] leading-snug">{p.problem}</dd>
        </div>
        <div>
          <dt className="type-label text-text-muted">Stack</dt>
          <dd className="mt-2 flex flex-wrap gap-1.5">
            {p.stack.map((s) => (
              <span key={s} className="type-label border-line-strong border px-2 py-1">
                {s}
              </span>
            ))}
          </dd>
        </div>
      </dl>
      {p.metrics.length > 0 && (
        <dl className="border-line mt-6 grid grid-cols-3 gap-4 border-t pt-5">
          {p.metrics.map((x) => (
            <div key={x.label}>
              <dd className="font-display text-3xl font-extrabold">{x.value}</dd>
              <dt className="type-label text-text-muted mt-1">{x.label}</dt>
            </div>
          ))}
        </dl>
      )}
      <H className="type-label text-text-muted mt-6">Highlights</H>
      <ul className="mt-3 space-y-2.5 text-[15px] leading-snug">
        {p.highlights.map((o) => (
          <li key={o} className="flex gap-3">
            <span aria-hidden="true" className="text-accent">
              ✓
            </span>
            {o}
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-wrap gap-2">
        <ChamferButton href={`/work/${p.slug}`} label="Case study" size="sm" arrow="up-right" />
        {p.links.repo && (
          <ChamferButton
            href={p.links.repo}
            label="GitHub"
            size="sm"
            variant="secondary"
            arrow="up-right"
          />
        )}
        {p.links.live && (
          <ChamferButton
            href={p.links.live}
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

export function Work({ meta }: { meta: SectionMeta }) {
  return (
    <Section meta={meta}>
      <ProjectIndex
        rows={projects.map((p) => ({
          slug: p.slug,
          name: p.name,
          title: p.title,
          status: p.status === "shipped" ? "Shipped" : "In progress",
          year: p.year,
          stack: p.stack,
        }))}
        visuals={projects.map((p) => (
          <Visual key={p.slug} p={p} prefix="d-" />
        ))}
        visualsMobile={projects.map((p) => (
          <Visual key={p.slug} p={p} prefix="m-" />
        ))}
        cards={projects.map((p) => (
          <ProjectCard key={p.slug} p={p} />
        ))}
      />
    </Section>
  );
}
