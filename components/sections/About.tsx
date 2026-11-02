// About — inspired by KPR's dossier cards (brief §10.02): word-fill statement, five disciplines (not skill
// bars) and a 1px facts table, the one place roles and education appear on the home page (D-061). Cards
// expand with native <details>, so they work without JS.
import { ChevronDown } from "lucide-react";
import { disciplineSigils } from "@/components/hud/Sigils";
import { WordFill } from "@/components/hud/WordFill";
import { aboutStatement } from "@/content/disciplines";
import { profile } from "@/content/profile";
import type { SectionMeta } from "@/content/sections";
import { disciplines, projects, roles } from "@/lib/content";
import type { LeetcodeStats } from "@/lib/stats/schema";
import { Section } from "./Section";

const accents = ["text-accent", "text-accent-3", "text-accent-2"] as const;

export function About({ meta, leetcode }: { meta: SectionMeta; leetcode: LeetcodeStats }) {
  const facts: [string, string][] = [
    ["Class of 2026", profile.education.short],
    ...roles.map((r): [string, string] => [r.short, r.org]),
    [`LeetCode ${leetcode.badge ?? "rated"}`, `Top ${leetcode.topPercentage}%`],
    [`${projects.length} flagship systems`, projects.map((p) => p.name).join(" · ")],
    ["Base", profile.location],
  ];

  return (
    <Section meta={meta}>
      <WordFill text={aboutStatement} className="type-statement max-w-4xl" />

      <div className="mt-16 grid gap-10 lg:mt-24 xl:grid-cols-[1fr_20rem]">
        <ul
          className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
          aria-label="Disciplines"
          data-scan="disciplines"
        >
          {disciplines.map((d, i) => {
            const Sigil = disciplineSigils[d.id];
            return (
              <li
                key={d.id}
                className={i % 3 === 1 ? "lg:translate-y-10" : ""}
                data-discipline={d.id}
              >
                <details className="chamfer group/att h-full p-5 [--cut:14px] open:[--chamfer-border:var(--text-muted)]">
                  <span aria-hidden="true" className="chamfer-bg bg-bg-elev" />
                  <summary className="flex cursor-pointer list-none flex-col gap-6 [&::-webkit-details-marker]:hidden">
                    <span className="flex items-start justify-between">
                      <Sigil className={`size-7 ${accents[i % 3]}`} />
                      <ChevronDown
                        size={16}
                        strokeWidth={1.5}
                        aria-hidden="true"
                        className="text-text-muted transition-transform group-open/att:rotate-180"
                      />
                    </span>
                    <span>
                      <span className="type-label text-text-muted block">{d.discipline}</span>
                      <span className="font-display mt-1 block text-[15px] font-extrabold tracking-tight break-words uppercase sm:text-lg">
                        {d.name}
                      </span>
                      <span className="mt-3 block text-[15px] leading-snug">{d.line}</span>
                    </span>
                  </summary>
                  {d.proof.length > 0 && (
                    <ul className="border-line mt-5 space-y-2 border-t pt-4 text-sm">
                      {d.proof.map((p) => (
                        <li key={p.text} className="text-text-muted flex gap-2">
                          <span aria-hidden="true">+</span>
                          {p.href ? (
                            <a
                              href={p.href}
                              className="hover:text-text underline-offset-4 hover:underline"
                            >
                              {p.text}
                            </a>
                          ) : (
                            <span>{p.text}</span>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </details>
              </li>
            );
          })}
        </ul>

        <table
          className="type-label border-line-strong h-fit w-full border-collapse border"
          data-scan="facts"
        >
          <caption className="sr-only">Quick facts</caption>
          <tbody>
            {facts.map(([k, v]) => (
              <tr key={k} className="border-line border-b last:border-b-0">
                <th scope="row" className="text-text px-4 py-3.5 text-left font-normal">
                  {k}
                </th>
                <td className="text-text-muted px-4 py-3.5 text-right">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}
