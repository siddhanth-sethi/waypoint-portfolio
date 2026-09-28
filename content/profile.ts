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
  email: "siddhanth1105@gmail.com",
  education: {
    degree: "B.Tech, Computer Science and Engineering",
    school: "Indian Institute of Information Technology (IIIT) Agartala",
    years: "2022–2026",
  },
  availability: "Full-time roles & freelance",
  location: "India · IST",
  /** Short base for the HUD, next to the IST clock. */
  base: "India", // `[CITY]` pending (CONTENT_TODO §9)
  links: {
    github: "https://github.com/siddhanth-sethi",
    linkedin: "https://www.linkedin.com/in/siddhanthsethi1105/",
    leetcode: "https://leetcode.com/u/sid_1105/",
  },
} as const;
