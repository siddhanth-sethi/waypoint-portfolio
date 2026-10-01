// About — "Character Sheet" (brief §10.02): word-fill statement, six Attunements (not skill bars),
// and a 1px stat table. Cards expand with native <details>, so they work without JS.
import { ChevronDown } from "lucide-react";
import { attunementSigils } from "@/components/hud/Sigils";
import { WordFill } from "@/components/hud/WordFill";
import { aboutStatement } from "@/content/attunements";
import { profile } from "@/content/profile";
import type { Waypoint } from "@/content/waypoints";
import { attunements, missions } from "@/lib/content";
import type { LeetcodeStats } from "@/lib/stats/schema";
import { Section } from "./Section";

const accents = ["text-accent", "text-accent-3", "text-accent-2"] as const;

export function About({ waypoint, leetcode }: { waypoint: Waypoint; leetcode: LeetcodeStats }) {
  const stats: [string, string][] = [
    ["Class of 2026", profile.education.short],
    [`LeetCode ${leetcode.badge ?? "rated"}`, `Top ${leetcode.topPercentage}%`],
    [`${missions.length} flagship systems`, missions.map((m) => m.codename).join(" · ")],
    ["Base", profile.location],
  ];

  return (
    <Section waypoint={waypoint}>
      <WordFill text={aboutStatement} className="type-statement max-w-4xl" />

      <div className="mt-16 grid gap-10 lg:mt-24 xl:grid-cols-[1fr_20rem]">
        <ul
          className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
          aria-label="Attunements"
          data-scan="attunements"
        >
          {attunements.map((a, i) => {
            const Sigil = attunementSigils[a.id];
            return (
              <li
                key={a.id}
                className={i % 3 === 1 ? "lg:translate-y-10" : ""}
                data-attunement={a.id}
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
                      <span className="type-label text-text-muted block">{a.discipline}</span>
                      <span className="font-display mt-1 block text-[15px] font-extrabold tracking-tight break-words uppercase sm:text-lg">
                        {a.name}
                      </span>
                      <span className="mt-3 block text-[15px] leading-snug">{a.passive}</span>
                    </span>
                  </summary>
                  {a.proof.length > 0 && (
                    <ul className="border-line mt-5 space-y-2 border-t pt-4 text-sm">
                      {a.proof.map((p) => (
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

        <table className="type-label border-line-strong h-fit w-full border-collapse border">
          <caption className="sr-only">Quick facts</caption>
          <tbody>
            {stats.map(([k, v]) => (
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
