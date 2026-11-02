// Resume — clean, print-optimised HTML resume (brief §10.09): one page, no motion, no phone number.
import type { Metadata } from "next";
import Link from "next/link";
import { PrintButton } from "@/components/resume/PrintButton";
import { certifications } from "@/content/experience";
import { jee, profile } from "@/content/profile";
import { skills } from "@/content/skills";
import { positions, projects, roles } from "@/lib/content";
import { getLeetcode } from "@/lib/stats";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "Resume — Siddhanth Sethi",
  description: `Resume of ${profile.name}: ${profile.roles.slice(0, 3).join(", ")}.`,
  alternates: { canonical: "/resume" },
};

function H({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="border-text mt-6 mb-2 border-b pb-1 text-[11px] font-semibold tracking-[0.12em] uppercase print:mt-4">
      {children}
    </h2>
  );
}

export default async function Resume() {
  const lc = (await getLeetcode()).data;

  return (
    <div className="bg-bg min-h-dvh print:bg-white print:text-black">
      <nav className="type-label border-line mx-auto flex max-w-[52rem] items-center justify-between border-b px-6 py-2 print:hidden">
        <Link href="/" className="hover:text-accent min-h-11 content-center">
          ← Back to the site
        </Link>
        <PrintButton label="Print / save as PDF" />
      </nav>
      <main className="mx-auto max-w-[52rem] px-6 py-10 text-[14px] leading-snug print:max-w-none print:p-0 print:text-[10.5pt]">
        <header className="text-center">
          <h1 className="text-3xl font-semibold tracking-tight">{profile.name}</h1>
          <p className="mt-1">{profile.roles.slice(0, 3).join(" · ")}</p>
          <p className="text-text-muted mt-1 print:text-black">
            {profile.email} · linkedin.com/in/siddhanthsethi1105 · github.com/
            {profile.handles.github}
          </p>
        </header>

        <H>Education</H>
        <p className="flex justify-between">
          <strong>{profile.education.school}</strong>
          <span>{profile.education.years}</span>
        </p>
        <p className="italic">{profile.education.degree}</p>

        <H>Experience</H>
        {roles.map((r) => (
          <div key={r.title} className="mb-2">
            <p className="flex justify-between">
              <span>
                <strong>{r.org}</strong> | {r.title}
              </span>
              {r.when && <span>{r.when}</span>}
            </p>
            <ul className="ml-4 list-disc">
              {r.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </div>
        ))}

        <H>Projects</H>
        {projects.map((m) => (
          <div key={m.slug} className="mb-2">
            <p>
              <strong>
                {m.name} — {m.title}
              </strong>{" "}
              | <em>{m.stack.join(", ")}</em>
            </p>
            <ul className="ml-4 list-disc">
              {m.highlights.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
          </div>
        ))}

        <H>Technical skills</H>
        {Object.entries(skills.groups).map(([g, items]) => (
          <p key={g}>
            <strong>{g}:</strong> {items.join(", ")}
          </p>
        ))}

        <H>Honours</H>
        <ul className="ml-4 list-disc">
          <li>
            {lc.badge ?? "Rated"} on LeetCode with a contest rating of {lc.rating} (global top{" "}
            {lc.topPercentage}%); {lc.solved.all} problems solved.
          </li>
          <li>
            JEE Main 2022: All India Rank {jee.rank} among {jee.of.replace("candidates", "").trim()}{" "}
            candidates ({jee.percentile.toLowerCase()}).
          </li>
        </ul>

        <H>Certifications</H>
        <ul className="ml-4 list-disc">
          {certifications.map((c) => (
            <li key={c.name}>
              {c.name} — {c.issuer}
            </li>
          ))}
        </ul>

        <H>Positions of responsibility</H>
        {positions.map((p) => (
          <p key={p.org} className="flex justify-between">
            <span>
              <strong>{p.title}</strong>, {p.org}
            </span>
            {p.when && <span>{p.when}</span>}
          </p>
        ))}
      </main>
    </div>
  );
}
