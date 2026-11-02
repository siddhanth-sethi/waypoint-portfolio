// sections — the home page's sections in scroll order (brief §10, as cut down in DECISIONS D-061). Drives the
// nav, rail, map, indices and the world's camera path. Indices are assigned at runtime from the *enabled*
// list (lib/content.ts), so a hidden section leaves no gap.

export type SectionId = "hero" | "about" | "work" | "writing" | "skills" | "contact";

export type SectionDef = {
  id: SectionId;
  label: string;
  title: string;
  /** Glyph index drawn hollow ("unscanned") in the section heading; -1 for none. */
  hollow: number;
  nav: boolean;
};

export const sectionDefs: readonly SectionDef[] = [
  { id: "hero", label: "Home", title: "Siddhanth Sethi", hollow: -1, nav: false },
  { id: "about", label: "About", title: "About", hollow: 2, nav: true },
  { id: "work", label: "Work", title: "Work", hollow: 1, nav: true },
  // Shown only once there is writing (content/writing.ts, CONTENT_TODO §4).
  { id: "writing", label: "Writing", title: "Writing", hollow: 3, nav: true },
  { id: "skills", label: "Skills", title: "Skills", hollow: 2, nav: true },
  { id: "contact", label: "Contact", title: "Contact", hollow: -1, nav: true },
];

export type SectionMeta = SectionDef & { index: number };

export const pad3 = (n: number) => String(n).padStart(3, "0");
