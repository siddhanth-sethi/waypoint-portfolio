// types — data the server hands to the lazy motion layer (kept tiny; no content modules in the chunk).
export type WaypointNav = { id: string; label: string; title: string; index: number };

export type ExperienceData = {
  waypoints: WaypointNav[];
  email: string;
  missions: { slug: string; codename: string; title: string }[];
  writing: { title: string; href: string }[];
};
