// waypoints — the places in the world, in scroll order (brief §8.2, §10). Drives nav, rail, map and indices.
// Indices are assigned at runtime from the *enabled* list (lib/content.ts), so hidden sections leave no gaps.

export type WaypointId =
  | "origin"
  | "about"
  | "missions"
  | "ranked"
  | "archive"
  | "training"
  | "journey"
  | "commissions"
  | "loadout"
  | "off-duty"
  | "contact";

export type WaypointDef = {
  id: WaypointId;
  label: string;
  title: string;
  /** Glyph index drawn hollow ("unscanned") in the section heading. */
  hollow: number;
  /** Fictional world coordinates for the section HUD. */
  coords: string;
  nav: boolean;
};

export const waypointDefs: readonly WaypointDef[] = [
  {
    id: "origin",
    label: "Origin",
    title: "The Vista",
    hollow: -1,
    coords: "N 23°50′ E 91°16′",
    nav: false,
  },
  {
    id: "about",
    label: "Character",
    title: "Character sheet",
    hollow: 4,
    coords: "N 23°51′ E 91°18′",
    nav: true,
  },
  {
    id: "missions",
    label: "Missions",
    title: "Missions",
    hollow: 3,
    coords: "N 23°53′ E 91°21′",
    nav: true,
  },
  {
    id: "ranked",
    label: "Ranked",
    title: "Ranked",
    hollow: 1,
    coords: "N 23°56′ E 91°22′",
    nav: true,
  },
  {
    id: "archive",
    label: "Archive",
    title: "The Archive",
    hollow: 6,
    coords: "N 23°58′ E 91°19′",
    nav: true,
  },
  {
    id: "training",
    label: "Training",
    title: "Training grounds",
    hollow: 2,
    coords: "N 24°00′ E 91°17′",
    nav: false,
  },
  {
    id: "journey",
    label: "Journey",
    title: "Journey log",
    hollow: 1,
    coords: "N 24°02′ E 91°14′",
    nav: true,
  },
  {
    id: "commissions",
    label: "Commissions",
    title: "Commissions",
    hollow: 5,
    coords: "N 24°03′ E 91°10′",
    nav: true,
  },
  {
    id: "loadout",
    label: "Loadout",
    title: "Loadout",
    hollow: 4,
    coords: "N 24°05′ E 91°07′",
    nav: true,
  },
  {
    id: "off-duty",
    label: "Off-Duty",
    title: "Off-Duty",
    hollow: 1,
    coords: "N 24°06′ E 91°03′",
    nav: false,
  },
  {
    id: "contact",
    label: "Contact",
    title: "Final waypoint",
    hollow: -1,
    coords: "N 24°08′ E 91°00′",
    nav: true,
  },
];

export type Waypoint = WaypointDef & { index: number };

export const pad3 = (n: number) => String(n).padStart(3, "0");
