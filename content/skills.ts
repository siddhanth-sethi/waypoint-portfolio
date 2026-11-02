// skills — the resume's skills (brief §10.09). "used" says where each core skill was applied; entries without
// an href have no page of their own.

type Use = { label: string; href?: string };

export const skills: { core: { name: string; used: Use[] }[]; groups: Record<string, string[]> } = {
  core: [
    { name: "C++", used: [{ label: "GraphSTL", href: "/work/graphstl" }] },
    {
      name: "TypeScript / JS",
      used: [{ label: "LogPort", href: "/work/logport" }, { label: "This site" }],
    },
    {
      name: "React",
      used: [{ label: "LogPort dashboard", href: "/work/logport" }, { label: "This site" }],
    },
    { name: "Node.js", used: [{ label: "LogPort · Fastify API", href: "/work/logport" }] },
    {
      name: "Redis",
      used: [{ label: "LogPort · queue, Pub/Sub, rate limiter", href: "/work/logport" }],
    },
    { name: "ClickHouse", used: [{ label: "LogPort · storage", href: "/work/logport" }] },
    { name: "Figma", used: [{ label: "Techugo" }, { label: "DCC Design Lead" }] },
    { name: "Product", used: [{ label: "Darwix AI" }, { label: "E-Cell" }] },
  ],
  groups: {
    Languages: ["C", "C++", "JavaScript", "TypeScript"],
    Technologies: ["HTML5", "CSS3", "Tailwind CSS", "React", "Node.js", "Fastify", "WebSocket"],
    Databases: ["MongoDB", "SQL", "Redis", "ClickHouse"],
    Fundamentals: [
      "Data structures & algorithms",
      "OOP",
      "Operating systems",
      "DBMS",
      "Distributed systems",
    ],
    Tools: [
      "Git",
      "GitHub",
      "VS Code",
      "Docker",
      "CMake",
      "Figma",
      "Canva",
      "Filmora",
      "Adobe Acrobat",
    ],
  },
};
