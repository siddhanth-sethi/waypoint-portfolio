// profile — single source of truth for identity facts (brief §2). Placeholders tracked in CONTENT_TODO.md.
export const profile = {
  name: "Siddhanth Sethi",
  roles: [
    "Product Manager",
    "Full-Stack Engineer",
    "UI/UX Designer",
    "Writer",
    "Educator",
    "Player",
  ],
  /** Approved at Checkpoint 1. */
  headline: "I close the gap between what should exist and what does.",
  pitch:
    "CS engineer from IIIT Agartala working across product, full-stack systems and design. Available for full-time developer and PM roles, and for freelance work.",
  email: "siddhanth1105@gmail.com",
  education: {
    degree: "B.Tech, Computer Science and Engineering",
    school: "Indian Institute of Information Technology (IIIT) Agartala",
    short: "IIIT Agartala",
    years: "2022–2026",
  },
  availability: {
    headline: "Available · Full-time roles & freelance",
    detail:
      "Full-time developer and product roles first; freelance websites, UI/UX and automation second.",
  },
  location: "India · IST", // `[CITY]` pending (CONTENT_TODO §9)
  /** Short base for the HUD, next to the IST clock. */
  base: "India",
  links: {
    github: "https://github.com/siddhanth-sethi",
    linkedin: "https://www.linkedin.com/in/siddhanthsethi1105/",
    leetcode: "https://leetcode.com/u/sid_1105/",
    x: "[X_URL]",
  },
  handles: { github: "siddhanth-sethi", leetcode: "sid_1105" },
  /** Public, phone-free resume PDF (DECISIONS D-006). */
  resumePdf: "[RESUME_PUBLIC_PDF]",
  sourceRepo: { url: "https://github.com/siddhanth-sethi/waypoint-portfolio", public: false },
} as const;
