// content — validates every /content module at import (bad content fails the build) and derives what is
// renderable: placeholders removed (D-001), section `enabled` flags, and section indices.
import { z } from "zod";
import { disciplines as rawDisciplines } from "@/content/disciplines";
import { positions as rawPositions, roles as rawRoles } from "@/content/experience";
import { projects as rawProjects } from "@/content/projects";
import { article, discipline, project, role } from "@/content/schema";
import { sectionDefs, type SectionId, type SectionMeta } from "@/content/sections";
import { writing as rawWriting } from "@/content/writing";
import { isPlaceholder, real } from "./placeholder";

export const disciplines = z
  .array(discipline)
  .parse(rawDisciplines)
  .map((d) => ({ ...d, proof: d.proof.filter((p) => !isPlaceholder(p.text)) }));

export const projects = z
  .array(project)
  .parse(rawProjects)
  .map((p) => ({
    ...p,
    year: real(p.year),
    metrics: p.metrics.filter((x) => !isPlaceholder(x.value)),
    links: { repo: real(p.links.repo), live: real(p.links.live) },
    caseStudy: {
      ...p.caseStudy,
      results: p.caseStudy.results.filter((r) => !isPlaceholder(r.value)),
    },
  }));

export type Project = (typeof projects)[number];

export const roles = z
  .array(role)
  .parse(rawRoles)
  .map((r) => ({ ...r, when: real(r.when), bullets: r.bullets.filter((b) => !isPlaceholder(b)) }));

export const positions = rawPositions.map((p) => ({ ...p, when: real(p.when) }));

export const writing = z
  .array(article)
  .parse(rawWriting)
  .sort((a, b) => b.date.localeCompare(a.date));

const enabled: Record<SectionId, boolean> = {
  hero: true,
  about: disciplines.length > 0,
  work: projects.length > 0,
  writing: writing.length > 0,
  skills: true,
  contact: true,
};

export const sections: SectionMeta[] = sectionDefs
  .filter((s) => enabled[s.id])
  .map((s, i) => ({ ...s, index: i + 1 }));

export function section(id: SectionId): SectionMeta | undefined {
  return sections.find((s) => s.id === id);
}

export const isEnabled = (id: SectionId) => enabled[id];
