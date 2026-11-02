// types — data the server hands to the lazy motion layer (kept tiny; no content modules in the chunk).
export type SectionNav = { id: string; label: string; title: string; index: number };

export type ExperienceData = {
  sections: SectionNav[];
  email: string;
  projects: { slug: string; name: string; title: string }[];
  writing: { title: string; href: string }[];
};
