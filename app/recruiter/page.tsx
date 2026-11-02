// Recruiter Mode (brief §9.3): one column, no world, no boot, fades only; every fact a
// recruiter needs within 30 seconds, in the brief's order (availability removed in D-061).
import { jsonLd, personLd } from "@/lib/seo";
import type { Metadata } from "next";
import { Frame } from "@/components/frame/Frame";
import { ChamferButton } from "@/components/hud/ChamferButton";
import { certifications } from "@/content/experience";
import { jee, profile } from "@/content/profile";
import { skills } from "@/content/skills";
import { positions, projects, roles, writing } from "@/lib/content";
import { real } from "@/lib/placeholder";
import { getLeetcode } from "@/lib/stats";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Siddhanth Sethi — Recruiter summary",
  description: `${profile.roles.slice(0, 3).join(", ")}. ${profile.pitch}`,
  alternates: { canonical: "/?mode=recruiter" },
};

function H({ children }: { children: React.ReactNode }) {
  return <h2 className="type-label text-text-muted border-line mb-5 border-b pb-2">{children}</h2>;
}

export default async function Recruiter() {
  const lc = await getLeetcode();
  const pdf = real(profile.resumePdf);

  return (
    <Frame mode="recruiter" nav={false} spy={[]} hint="Recruiter mode · minimal motion">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(personLd()) }} />
      <div className="mx-auto max-w-3xl space-y-14 pb-10">
        <header>
          <p className="type-label text-text-muted">{"// Summary"}</p>
          <h1 className="font-display mt-4 text-4xl leading-none font-extrabold tracking-tight uppercase sm:text-6xl">
            {profile.name}
          </h1>
          <p className="type-label text-text mt-4">{profile.roles.join(" · ")}</p>
          <p className="text-text-muted mt-4 max-w-2xl">{profile.pitch}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <ChamferButton
              href={pdf ?? "/resume"}
              label={pdf ? "Download resume" : "Resume"}
              arrow={pdf ? "down" : "up-right"}
            />
            <ChamferButton
              href={`mailto:${profile.email}`}
              label="Email"
              variant="secondary"
              arrow="up-right"
            />
            <ChamferButton
              href={profile.links.linkedin}
              label="LinkedIn"
              variant="secondary"
              arrow="up-right"
            />
          </div>
        </header>

        <section aria-labelledby="r-projects">
          <H>
            <span id="r-projects">Top projects</span>
          </H>
          <div className="space-y-8">
            {projects.map((p) => (
              <article key={p.slug}>
                <h3 className="font-display text-xl font-extrabold uppercase">
                  {p.name}{" "}
                  <span className="text-text-muted font-sans text-base font-normal normal-case">
                    · {p.title}
                  </span>
                </h3>
                <p className="text-text-muted mt-2 text-[15px]">{p.summary}</p>
                {p.metrics.length > 0 ? (
                  <dl className="mt-3 flex flex-wrap gap-x-8 gap-y-2">
                    {p.metrics.map((x) => (
                      <div key={x.label} className="flex items-baseline gap-2">
                        <dd className="font-display text-lg font-extrabold">{x.value}</dd>
                        <dt className="type-label text-text-muted">{x.label}</dt>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <ul className="type-label mt-3 flex flex-wrap gap-1.5">
                    {p.stack.map((s) => (
                      <li key={s} className="border-line-strong border px-2 py-1">
                        {s}
                      </li>
                    ))}
                  </ul>
                )}
                <p className="type-label mt-3 flex gap-5">
                  <a href={`/work/${p.slug}`} className="hover:text-accent">
                    Case study ↗
                  </a>
                  {p.links.repo && (
                    <a href={p.links.repo} className="hover:text-accent">
                      GitHub ↗
                    </a>
                  )}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="r-stats">
          <H>
            <span id="r-stats">Stats</span>
          </H>
          <dl className="grid grid-cols-2 gap-6 sm:grid-cols-4">
            {[
              [
                String(lc.data.rating),
                `LeetCode rating${lc.data.badge ? ` · ${lc.data.badge}` : ""}`,
              ],
              [`Top ${lc.data.topPercentage}%`, "LeetCode, global"],
              [String(lc.data.solved.all), "LeetCode problems solved"],
              [jee.rank, `JEE Main 2022 AIR · ${jee.percentile.toLowerCase()}`],
            ].map(([v, l]) => (
              <div key={l}>
                <dd className="font-display text-2xl font-extrabold">{v}</dd>
                <dt className="type-label text-text-muted mt-1">{l}</dt>
              </div>
            ))}
          </dl>
          <p className="type-label text-text-muted mt-4">
            {lc.live ? "Live" : "Cached"} · LeetCode
          </p>
        </section>

        <section aria-labelledby="r-exp">
          <H>
            <span id="r-exp">Experience & education</span>
          </H>
          <ul className="space-y-5">
            {roles.map((r) => (
              <li key={r.title}>
                <p className="flex flex-wrap justify-between gap-2">
                  <span className="font-semibold">
                    {r.title} <span className="text-text-muted font-normal">· {r.org}</span>
                  </span>
                  {r.when && <span className="type-label text-text-muted">{r.when}</span>}
                </p>
                {r.bullets[0] && <p className="text-text-muted mt-1 text-[15px]">{r.bullets[0]}</p>}
              </li>
            ))}
            <li>
              <p className="flex flex-wrap justify-between gap-2">
                <span className="font-semibold">
                  {profile.education.degree}{" "}
                  <span className="text-text-muted font-normal">· {profile.education.short}</span>
                </span>
                <span className="type-label text-text-muted">{profile.education.years}</span>
              </p>
            </li>
          </ul>
          <p className="type-label text-text-muted mt-5">
            {positions.map((p) => `${p.title}, ${p.org}`).join(" · ")}
          </p>
        </section>

        <section aria-labelledby="r-skills">
          <H>
            <span id="r-skills">Skills</span>
          </H>
          <dl className="space-y-3">
            {Object.entries(skills.groups).map(([g, items]) => (
              <div key={g} className="grid gap-1 sm:grid-cols-[9rem_1fr]">
                <dt className="type-label text-text-muted">{g}</dt>
                <dd className="text-[15px]">{items.join(" · ")}</dd>
              </div>
            ))}
          </dl>
          <p className="type-label text-text-muted mt-4">
            Certifications · {certifications.map((c) => `${c.issuer}`).join(" · ")}
          </p>
        </section>

        {writing.length > 0 && (
          <section aria-labelledby="r-writing">
            <H>
              <span id="r-writing">Writing</span>
            </H>
            <ul className="space-y-2">
              {writing.slice(0, 3).map((a) => (
                <li key={a.slug}>
                  <a href={a.href} className="hover:text-accent">
                    {a.title}
                  </a>{" "}
                  <span className="type-label text-text-muted">· {a.venue}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section aria-labelledby="r-contact">
          <H>
            <span id="r-contact">Contact</span>
          </H>
          <p className="flex flex-wrap gap-x-8 gap-y-2">
            <a href={`mailto:${profile.email}`} className="hover:text-accent">
              {profile.email}
            </a>
            <a href={profile.links.linkedin} className="hover:text-accent">
              LinkedIn ↗
            </a>
            <a href={profile.links.github} className="hover:text-accent">
              GitHub ↗
            </a>
          </p>
        </section>
      </div>
    </Frame>
  );
}
