// hero — copy for the first section. Headline lives in profile.ts; manifesto approved at Checkpoint 1.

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
  roleCycle: ["Product Manager", "Full-Stack Engineer", "UI/UX Designer", "Writer", "Educator"],
  ctas: {
    primary: { label: "View work", href: "#work" },
    resume: { label: "Resume", href: "#skills" },
  },
} as const;
