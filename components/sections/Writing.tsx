// Writing — articles and research as 1px rows, inspired by Eric Cole (brief §10.05). Rendered only when
// entries exist.
import type { SectionMeta } from "@/content/sections";
import { writing } from "@/lib/content";
import { Section } from "./Section";

export function Writing({ meta }: { meta: SectionMeta }) {
  return (
    <Section meta={meta}>
      <table className="w-full border-collapse text-left">
        <thead className="type-label text-text-muted">
          <tr className="border-line-strong border-b">
            <th className="py-3 font-normal">Type</th>
            <th className="py-3 font-normal">Title</th>
            <th className="hidden py-3 font-normal md:table-cell">Venue</th>
            <th className="py-3 text-right font-normal">Date</th>
          </tr>
        </thead>
        <tbody>
          {writing.map((a) => (
            <tr key={a.slug} className="border-line border-b">
              <td className="type-label text-text-muted py-4 pr-4">{a.type}</td>
              <td className="py-4 pr-4">
                <a href={a.href} className="hover:text-accent">
                  {a.title}
                </a>
                <span className="type-label text-text-muted block">
                  {a.minutes} min · {a.tags.join(" · ")}
                </span>
              </td>
              <td className="type-label text-text-muted hidden py-4 md:table-cell">{a.venue}</td>
              <td className="type-label text-text-muted py-4 text-right">{a.date}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Section>
  );
}
