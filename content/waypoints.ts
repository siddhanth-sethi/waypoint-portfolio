// waypoints — the eleven places in the world, in scroll order (brief §8.2, §10). Drives nav, rail, map.

export type Waypoint = {
  id: string;
  index: number;
  label: string;
  title: string;
  /** Fictional world coordinates for the section HUD. */
  coords: string;
  /** Shown in the top-bar nav on desktop. */
  nav: boolean;
};

export const waypoints: readonly Waypoint[] = [
  {
    id: "origin",
    index: 1,
    label: "Origin",
    title: "The Vista",
    coords: "N 23°50′ E 91°16′",
    nav: false,
  },
  {
    id: "about",
    index: 2,
    label: "Character",
    title: "Character Sheet",
    coords: "N 23°51′ E 91°18′",
    nav: true,
  },
  {
    id: "missions",
    index: 3,
    label: "Missions",
    title: "Missions",
    coords: "N 23°53′ E 91°21′",
    nav: true,
  },
  {
    id: "ranked",
    index: 4,
    label: "Ranked",
    title: "Ranked",
    coords: "N 23°56′ E 91°22′",
    nav: true,
  },
  {
    id: "archive",
    index: 5,
    label: "Archive",
    title: "The Archive",
    coords: "N 23°58′ E 91°19′",
    nav: true,
  },
  {
    id: "training",
    index: 6,
    label: "Training",
    title: "Training Grounds",
    coords: "N 24°00′ E 91°17′",
    nav: false,
  },
  {
    id: "journey",
    index: 7,
    label: "Journey",
    title: "Journey Log",
    coords: "N 24°02′ E 91°14′",
    nav: true,
  },
  {
    id: "commissions",
    index: 8,
    label: "Commissions",
    title: "Commissions",
    coords: "N 24°03′ E 91°10′",
    nav: true,
  },
  {
    id: "loadout",
    index: 9,
    label: "Loadout",
    title: "Loadout",
    coords: "N 24°05′ E 91°07′",
    nav: false,
  },
  {
    id: "off-duty",
    index: 10,
    label: "Off-Duty",
    title: "Off-Duty",
    coords: "N 24°06′ E 91°03′",
    nav: false,
  },
  {
    id: "contact",
    index: 11,
    label: "Contact",
    title: "Final Waypoint",
    coords: "N 24°08′ E 91°00′",
    nav: true,
  },
];

export const pad3 = (n: number) => String(n).padStart(3, "0");
