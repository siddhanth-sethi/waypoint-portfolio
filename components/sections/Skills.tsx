// Skills — inspired by Eric Cole's 1px tables (brief §10.09): core skill tiles with "where used" popovers,
// skill groups, certifications and key numbers. No skill bars or percentages (Hard Rule 5).
import { ChamferButton } from "@/components/hud/ChamferButton";
import { certifications } from "@/content/experience";
import { jee, profile } from "@/content/profile";
import type { SectionMeta } from "@/content/sections";
import { skills } from "@/content/skills";
import { real } from "@/lib/placeholder";
import type { LeetcodeStats } from "@/lib/stats/schema";
import { Section } from "./Section";

export function Skills({ meta, leetcode }: { meta: SectionMeta; leetcode: LeetcodeStats }) {
  const pdf = real(profile.resumePdf);
  const stats: [string, string][] = [
    [String(leetcode.rating), `LeetCode rating · ${leetcode.badge ?? ""}`.trim()],
    [`${leetcode.topPercentage}%`, "Global top, LeetCode"],
    [String(leetcode.solved.all), "Problems solved, LeetCode"],
    [jee.rank, "JEE Main 2022 AIR"],
  ];

  return (
    <Section
      meta={meta}
      aside={
        <div className="flex flex-wrap gap-2">
          {pdf && <ChamferButton href={pdf} label="Download PDF" arrow="down" />}
          <ChamferButton
            href="/resume"
            label="View as page"
            variant={pdf ? "secondary" : "primary"}
            arrow="up-right"
          />
        </div>
      }
    >
      <p className="type-label text-text-muted mb-4">Core</p>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4" data-scan="skills">
        {skills.core.map((e, i) => (
          <li key={e.name} className="group/eq relative">
            <div
              tabIndex={0}
              aria-describedby={`used-${e.name.replace(/\W/g, "")}`}
              className="chamfer flex min-h-24 items-end p-4 outline-none [--cut:12px] group-hover/eq:[--chamfer-border:var(--text-muted)]"
            >
              <span aria-hidden="true" className="chamfer-bg bg-bg-elev" />
              <span className="font-display text-[15px] font-extrabold tracking-tight break-words uppercase sm:text-lg">
                {e.name}
              </span>
            </div>
            <div
              id={`used-${e.name.replace(/\W/g, "")}`}
              role="tooltip"
              className={`glass border-line-strong type-label pointer-events-none absolute top-full z-10 mt-2 w-max max-w-[min(16rem,calc(100vw-5rem))] ${i % 2 ? "right-0" : "left-0"} ${i % 4 >= 2 ? "sm:right-0 sm:left-auto" : "sm:right-auto sm:left-0"} border p-3 opacity-0 transition-opacity group-focus-within/eq:pointer-events-auto group-focus-within/eq:opacity-100 group-hover/eq:pointer-events-auto group-hover/eq:opacity-100`}
            >
              <span className="text-text-muted">Used in · </span>
              {e.used.map((u, i) => (
                <span key={u.label}>
                  {i > 0 && <span className="text-text-muted"> · </span>}
                  {u.href ? (
                    <a href={u.href} className="text-text hover:text-accent">
                      {u.label}
                    </a>
                  ) : (
                    <span className="text-text">{u.label}</span>
                  )}
                </span>
              ))}
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-14 grid gap-12 lg:grid-cols-[1fr_22rem]">
        <div>
          <p className="type-label text-text-muted mb-4">All skills</p>
          <dl className="border-line-strong border">
            {Object.entries(skills.groups).map(([group, items]) => (
              <div
                key={group}
                className="border-line grid gap-2 border-b p-4 last:border-b-0 md:grid-cols-[10rem_1fr]"
              >
                <dt className="type-label text-text-muted">{group}</dt>
                <dd className="flex flex-wrap gap-1.5">
                  {items.map((s) => (
                    <span key={s} className="type-label border-line-strong border px-2 py-1">
                      {s}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="space-y-10">
          <div>
            <p className="type-label text-text-muted mb-4">Certifications</p>
            <ul className="space-y-2">
              {certifications.map((c) => (
                <li key={c.name}>
                  <a
                    href={c.href}
                    target="_blank"
                    rel="noreferrer"
                    className="group/b flex items-start gap-3"
                  >
                    <span aria-hidden="true" className="bg-gold mt-1.5 size-2 shrink-0 rotate-45" />
                    <span>
                      <span className="group-hover/b:text-accent block text-[15px] leading-snug">
                        {c.name}
                      </span>
                      <span className="type-label text-text-muted">{c.issuer} ↗</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="type-label text-text-muted mb-4">Numbers</p>
            <dl className="grid grid-cols-2 gap-5">
              {stats.map(([v, l]) => (
                <div key={l}>
                  <dd className="font-display text-2xl font-extrabold">{v}</dd>
                  <dt className="type-label text-text-muted mt-1">{l}</dt>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </Section>
  );
}
