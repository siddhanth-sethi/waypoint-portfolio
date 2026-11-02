// Case study — /work/[slug] (brief §10.03): the playable simulation, then problem, constraints, architecture,
// decisions and trade-offs, failure modes, what I'd do differently, results, stack and links. Every claim
// is checked against the project's source (content/projects.ts); unmeasured numbers stay hidden.
import { jsonLd, projectLd } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Frame } from "@/components/frame/Frame";
import { ChamferButton } from "@/components/hud/ChamferButton";
import { SimFallback } from "@/components/sections/Work";
import { ArchDiagram } from "@/components/visuals/ArchDiagram";
import { projects } from "@/lib/content";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  return p
    ? {
        title: `${p.name} — ${p.title} · Siddhanth Sethi`,
        description: p.summary,
        alternates: { canonical: `/work/${p.slug}` },
        openGraph: {
          type: "article",
          url: `/work/${p.slug}`,
          title: `${p.name} — ${p.title}`,
          description: p.summary,
        },
      }
    : {};
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-line grid gap-6 border-t py-12 lg:grid-cols-[14rem_1fr]">
      <h2 className="type-label text-text-muted">{title}</h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

/** Titled entries: decisions, failure modes, follow-ups. */
function Entries({ items }: { items: { title: string; body: string; tradeoff?: string }[] }) {
  return (
    <div className="space-y-8">
      {items.map((d) => (
        <div key={d.title} className="max-w-3xl">
          <h3 className="type-h3">{d.title}</h3>
          <p className="text-text-muted mt-2">{d.body}</p>
          {d.tradeoff && (
            <p className="mt-3 text-[15px]">
              <span className="type-label text-accent-3 mr-2">Trade-off</span>
              {d.tradeoff}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

export default async function CaseStudy({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const i = projects.findIndex((x) => x.slug === slug);
  const p = projects[i];
  if (!p) notFound();
  const cs = p.caseStudy;
  const no = String(i + 1).padStart(3, "0");

  return (
    <Frame nav={false} spy={[]} hint={`Project ${no} · ${p.name}`}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(projectLd(p)) }}
      />
      <article className="@container mx-auto max-w-6xl">
        <p className="type-label text-text-muted">
          <Link href="/#work" className="hover:text-text">
            ← Work
          </Link>
          <span className="mx-3">/</span>
          {no} · {p.status === "shipped" ? "Shipped" : "In progress"}
          {p.year && ` · ${p.year}`}
        </p>
        <h1 className="type-display-l mt-6">{p.name}</h1>
        <p className="type-h3 mt-4 max-w-3xl font-normal">{p.summary}</p>

        <div className="chamfer mt-12 p-6 [--cut:16px] lg:p-8">
          <span aria-hidden="true" className="chamfer-bg bg-bg-elev" />
          <div data-sim={p.slug}>
            <div className="sim-static">
              <SimFallback p={p} prefix="hero-" />
            </div>
          </div>
        </div>

        <Block title="Problem">
          <div className="max-w-3xl space-y-4">
            {cs.problem.map((para) => (
              <p key={para}>{para}</p>
            ))}
          </div>
        </Block>

        <Block title="Constraints">
          <ul className="max-w-3xl space-y-3">
            {cs.constraints.map((c) => (
              <li key={c} className="flex gap-3">
                <span aria-hidden="true" className="text-text-muted">
                  +
                </span>
                {c}
              </li>
            ))}
          </ul>
        </Block>

        <Block title="Architecture">
          {/* Wrapped: the figure's h-full would otherwise stretch to the whole grid cell. */}
          <div>
            <ArchDiagram diagram={cs.diagram} idPrefix="arch-" />
          </div>
          <dl className="mt-10 grid gap-x-10 gap-y-6 md:grid-cols-2">
            {cs.architecture.map((a) => (
              <div key={a.name}>
                <dt className="type-label text-text">{a.name}</dt>
                <dd className="text-text-muted mt-1 text-[15px]">{a.role}</dd>
              </div>
            ))}
          </dl>
        </Block>

        <Block title="Key decisions & trade-offs">
          <Entries items={cs.decisions} />
        </Block>

        <Block title="Failure modes handled">
          <Entries items={cs.failureModes} />
        </Block>

        <Block title="What I'd do differently">
          <Entries items={cs.differently} />
        </Block>

        <Block title="Results">
          <dl className="grid gap-x-10 gap-y-8 md:grid-cols-2">
            {cs.results.map((r) => (
              <div key={r.label}>
                <dd className="font-display text-3xl font-extrabold">{r.value}</dd>
                <dt className="type-label text-text mt-1">{r.label}</dt>
                <dd className="text-text-muted mt-2 text-sm">{r.source}</dd>
              </div>
            ))}
          </dl>
        </Block>

        <Block title="Stack">
          <ul className="flex flex-wrap gap-1.5">
            {p.stack.map((s) => (
              <li key={s} className="type-label border-line-strong border px-2 py-1">
                {s}
              </li>
            ))}
          </ul>
        </Block>

        <Block title="Links">
          <div className="flex flex-wrap gap-3">
            {p.links.repo && <ChamferButton href={p.links.repo} label="GitHub" arrow="up-right" />}
            {p.links.live && (
              <ChamferButton
                href={p.links.live}
                label="Live"
                variant="secondary"
                arrow="up-right"
              />
            )}
            <ChamferButton href="/#work" label="All work" variant="secondary" />
            {projects[i + 1] && (
              <ChamferButton
                href={`/work/${projects[i + 1].slug}`}
                label={`Next · ${projects[i + 1].name}`}
                variant="secondary"
                arrow="up-right"
              />
            )}
          </div>
        </Block>
      </article>
    </Frame>
  );
}
