// loadout — resume as inventory (brief §10.09). "used" links each skill to where it was applied.

export const loadout = {
  equipped: [
    { name: "C++", used: [{ label: "GraphSTL", href: "/work/graphstl" }] },
    {
      name: "TypeScript / JS",
      used: [
        { label: "LogStream", href: "/work/logstream" },
        { label: "This site", href: "#contact" },
      ],
    },
    {
      name: "React",
      used: [
        { label: "LogStream dashboard", href: "/work/logstream" },
        { label: "This site", href: "#contact" },
      ],
    },
    { name: "Node.js", used: [{ label: "LogStream · Fastify API", href: "/work/logstream" }] },
    {
      name: "Redis",
      used: [{ label: "LogStream · queue, Pub/Sub, rate limiter", href: "/work/logstream" }],
    },
    { name: "ClickHouse", used: [{ label: "LogStream · storage", href: "/work/logstream" }] },
    {
      name: "Figma",
      used: [
        { label: "Techugo", href: "#journey" },
        { label: "DCC Design Lead", href: "#journey" },
      ],
    },
    {
      name: "Product",
      used: [
        { label: "Darwix AI", href: "#journey" },
        { label: "E-Cell", href: "#journey" },
      ],
    },
  ],
  skills: {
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
  } as Record<string, string[]>,
};
