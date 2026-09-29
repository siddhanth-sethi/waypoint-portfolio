// content — validates every /content module at import (bad content fails the build) and derives what is
// renderable: placeholders removed (D-001), section `enabled` flags, and waypoint indices.
import { z } from "zod";
import { attunements as rawAttunements } from "@/content/attunements";
import { commissions as rawCommissions } from "@/content/commissions";
import { journey as rawJourney } from "@/content/journey";
import { missions as rawMissions } from "@/content/missions";
import { article, attunement, journeyNode, mission, service } from "@/content/schema";
import { teaching } from "@/content/teaching";
import { waypointDefs, type Waypoint, type WaypointId } from "@/content/waypoints";
import { writing as rawWriting } from "@/content/writing";
import { games } from "@/content/games";
import { isPlaceholder, real } from "./placeholder";

export const attunements = z
  .array(attunement)
  .parse(rawAttunements)
  .map((a) => ({
    ...a,
    proof: a.proof.filter((p) => !isPlaceholder(p.text)),
  }));

export const missions = z
  .array(mission)
  .parse(rawMissions)
  .map((m) => ({
    ...m,
    year: real(m.year),
    metrics: m.metrics.filter((x) => !isPlaceholder(x.value)),
    links: { repo: real(m.links.repo), live: real(m.links.live) },
    caseStudy: {
      problem: real(m.caseStudy.problem),
      decisions: typeof m.caseStudy.decisions === "string" ? undefined : m.caseStudy.decisions,
      results: real(m.caseStudy.results),
      next: real(m.caseStudy.next),
    },
  }));

export type Mission = (typeof missions)[number];

export const journey = z
  .array(journeyNode)
  .parse(rawJourney)
  .map((n) => ({ ...n, when: real(n.when), bullets: n.bullets.filter((b) => !isPlaceholder(b)) }));

export const writing = z
  .array(article)
  .parse(rawWriting)
  .sort((a, b) => b.date.localeCompare(a.date));

export const services = z
  .array(service)
  .parse(rawCommissions.services)
  .map((s) => ({ ...s, timeline: real(s.timeline), price: real(s.price) }));

const enabled: Record<WaypointId, boolean> = {
  origin: true,
  about: attunements.length > 0,
  missions: missions.length > 0,
  ranked: true,
  archive: writing.length > 0,
  training: teaching.roles.length > 0,
  journey: journey.length > 0,
  commissions: services.length > 0,
  loadout: true,
  "off-duty": games.length > 0,
  contact: true,
};

export const waypoints: Waypoint[] = waypointDefs
  .filter((w) => enabled[w.id])
  .map((w, i) => ({ ...w, index: i + 1 }));

export function waypoint(id: WaypointId): Waypoint | undefined {
  return waypoints.find((w) => w.id === id);
}

export const isEnabled = (id: WaypointId) => enabled[id];
