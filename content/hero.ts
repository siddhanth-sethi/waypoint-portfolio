// hero — copy for waypoint 01. Headline lives in profile.ts; manifesto approved at Checkpoint 1.

export const hero = {
  corners: {
    topLeft: ["// Siddhanth Sethi", "// Portfolio © 2026"],
    manifesto: [
      "Scope it like a PM.",
      "Design it like a designer.",
      "Ship it like an engineer.",
      "Then write the manual.",
    ],
    scrollPrompt: "Scroll down to explore.",
  },
  roleCycle: [
    "Product Manager",
    "Full-Stack Engineer",
    "UI/UX Designer",
    "Writer",
    "Educator",
    "Player",
  ],
  ctas: {
    primary: { label: "View missions", href: "#missions" },
    resume: { label: "Resume", href: "#loadout" },
    commissions: { label: "Open for commissions", href: "#commissions" },
  },
  origin: { label: "Waypoint_01 · Origin", coords: ["N 23°50′27″", "E 91°16′38″"] },
} as const;
