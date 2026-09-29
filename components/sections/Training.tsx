// Training — "Training Grounds" (brief §10.06): real roles; Eric Cole-style numbered approach cards
// (●●● headers). Sessions and counters render only when real ones exist.
import { teaching } from "@/content/teaching";
import type { Waypoint } from "@/content/waypoints";
import { real } from "@/lib/placeholder";
import { Section } from "./Section";

export function Training({ waypoint }: { waypoint: Waypoint }) {
  const intro = real(teaching.intro);
  const counters = [
    { v: real(teaching.counters.sessions), l: "Sessions run" },
    { v: real(teaching.counters.students), l: "Students reached" },
  ].filter((c) => c.v);

  return (
    <Section waypoint={waypoint} intro={intro}>
      <ul className="type-label mb-14 flex flex-wrap gap-x-10 gap-y-3">
        {teaching.roles.map((r) => (
          <li key={r.org} className="flex gap-3">
            <span className="text-text">{r.title}</span>
            <span className="text-text-muted">{r.org}</span>
          </li>
        ))}
      </ul>

      {counters.length > 0 && (
        <dl className="mb-14 flex gap-12">
          {counters.map((c) => (
            <div key={c.l}>
              <dd className="font-display text-5xl font-extrabold">{c.v}</dd>
              <dt className="type-label text-text-muted mt-2">{c.l}</dt>
            </div>
          ))}
        </dl>
      )}

      <p className="type-label text-text-muted mb-5">How I teach</p>
      <ol className="grid gap-4 md:grid-cols-3">
        {teaching.approach.map((a, i) => (
          <li key={a.title} className="border-line-strong border">
            <p
              className="type-label border-line-strong text-text-muted border-b px-3 py-1.5"
              aria-hidden="true"
            >
              {"●".repeat(i + 1)}
            </p>
            <div className="p-5">
              <p className="type-label text-text-muted">{String(i + 1).padStart(3, "0")}</p>
              <p className="type-label text-text mt-6">{a.title}</p>
              <p className="text-text-muted mt-3 text-[15px] leading-snug">{a.body}</p>
            </div>
          </li>
        ))}
      </ol>

      {teaching.sessions.length > 0 && (
        <ul className="mt-12 space-y-2">
          {teaching.sessions.map((s) => (
            <li key={s.title} className="type-label border-line flex justify-between border-b py-3">
              <span>{s.title}</span>
              <span className="text-text-muted">
                {s.audience} · {s.date}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
