// hero — copy for waypoint 01. Headline and manifesto are drafts awaiting approval (CONTENT_TODO §15).

export const hero = {
  corners: {
    topLeft: ["// Siddhanth Sethi", "// Portfolio © 2026"],
    /** Draft (`[MANIFESTO_4_LINES]`): built only from brief-stated facts. */
    manifesto: [
      "Scope it like a PM.",
      "Design it like a designer.",
      "Ship it like an engineer.",
      "Then write the manual.",
    ],
    scrollPrompt: "Scroll down to explore.",
  },
  /** The three options from brief §10.01. Siddhanth picks one at Checkpoint 1 (`[HERO_HEADLINE]`). */
  headlines: [
    "I scope it like a PM, design it like a designer, ship it like an engineer — then write the manual.",
    "Product brain. Systems hands. Designer's eye.",
    "I build products end-to-end: the why, the what, and the how it survives production.",
  ],
  roleCycle: [
    "Product Manager",
    "Full-Stack Engineer",
    "UI/UX Designer",
    "Writer",
    "Educator",
    "Player",
  ],
  status: "Available · Full-time roles & freelance",
  ctas: {
    primary: { label: "View missions", href: "#missions" },
    resume: { label: "Resume", href: "#loadout" },
    commissions: { label: "Open for commissions", href: "#commissions" },
  },
  origin: { label: "Waypoint_01 · Origin", coords: ["N 23°50′27″", "E 91°16′38″"] },
} as const;
