// Case study — /work/[slug] (brief §10.03). Only real sections render: problem, decisions, results and
// "what next" appear once Siddhanth writes them (CONTENT_TODO §2).
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Frame } from "@/components/frame/Frame";
import { ChamferButton } from "@/components/hud/ChamferButton";
import { Briefing } from "@/components/sections/Missions";
import { GraphDiagram } from "@/components/visuals/GraphDiagram";
import { LogStreamDiagram } from "@/components/visuals/LogStreamDiagram";
import { missions } from "@/lib/content";

export const dynamicParams = false;

export function generateStaticParams() {
  return missions.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const m = missions.find((x) => x.slug === slug);
  return m ? { title: `${m.codename} — ${m.title} · Siddhanth Sethi`, description: m.summary } : {};
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-line grid gap-6 border-t py-12 lg:grid-cols-[14rem_1fr]">
      <h2 className="type-label text-text-muted">{title}</h2>
      <div>{children}</div>
    </section>
  );
}

export default async function CaseStudy({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const i = missions.findIndex((x) => x.slug === slug);
  const m = missions[i];
  if (!m) notFound();
  const cs = m.caseStudy;

  return (
    <Frame nav={false} spy={[]} hint={`Mission ${String(i + 1).padStart(3, "0")} · ${m.codename}`}>
      <article className="@container mx-auto max-w-6xl">
        <p className="type-label text-text-muted">
          <Link href="/#missions" className="hover:text-text">
            ← Missions
          </Link>
          <span className="mx-3">/</span>
          {String(i + 1).padStart(3, "0")} · {m.status === "shipped" ? "Shipped" : "In progress"}
          {m.year && ` · ${m.year}`}
        </p>
        <h1 className="type-display-l mt-6">{m.codename}</h1>
        <p className="type-h3 mt-4 max-w-3xl font-normal">{m.summary}</p>

        <div className="chamfer mt-12 p-6 [--cut:16px] lg:p-8">
          <span aria-hidden="true" className="chamfer-bg bg-bg-elev" />
          <div data-sim={m.slug}>
            <div className="sim-static">
              {m.slug === "logstream" ? <LogStreamDiagram /> : <GraphDiagram />}
            </div>
          </div>
        </div>

        <Block title="Problem">
          <p className="max-w-3xl">{cs.problem ?? m.objective}</p>
        </Block>
        <Block title="Architecture">
          <dl className="grid gap-x-10 gap-y-5 md:grid-cols-2">
            {m.architecture.map((a) => (
              <div key={a.name}>
                <dt className="type-label text-text">{a.name}</dt>
                <dd className="text-text-muted mt-1 text-[15px]">{a.role}</dd>
              </div>
            ))}
          </dl>
        </Block>
        {cs.decisions && (
          <Block title="Key decisions">
            <div className="space-y-6">
              {cs.decisions.map((d) => (
                <div key={d.title}>
                  <h3 className="type-h3">{d.title}</h3>
                  <p className="text-text-muted mt-2">{d.body}</p>
                </div>
              ))}
            </div>
          </Block>
        )}
        <Block title="What was built">
          <Briefing m={m} />
        </Block>
        {cs.results && (
          <Block title="Results">
            <p>{cs.results}</p>
          </Block>
        )}
        {cs.next && (
          <Block title="What I'd do next">
            <p>{cs.next}</p>
          </Block>
        )}
        <div className="border-line flex flex-wrap gap-3 border-t pt-10">
          <ChamferButton href="/#missions" label="All missions" variant="secondary" />
          {missions[i + 1] && (
            <ChamferButton
              href={`/work/${missions[i + 1].slug}`}
              label={`Next · ${missions[i + 1].codename}`}
              arrow="up-right"
            />
          )}
        </div>
      </article>
    </Frame>
  );
}
