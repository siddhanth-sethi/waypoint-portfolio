// journey — timeline nodes in the brief's proposed order (§10.07). Missing dates are placeholders (CONTENT_TODO §14).
import type { z } from "zod";
import type { journeyNode } from "./schema";

export const journey: z.input<typeof journeyNode>[] = [
  {
    kind: "side",
    title: "JEE Main 2022",
    org: "National Testing Agency",
    when: "2022",
    bullets: ["All India Rank 39,725 of ~900,000 candidates: top 4.4 percentile nationally."],
    chips: ["Milestone"],
  },
  {
    kind: "main",
    title: "B.Tech, Computer Science and Engineering",
    org: "IIIT Agartala",
    when: "2022 – 2026",
    bullets: ["Coursework across DSA, OOP, operating systems, DBMS and distributed systems."],
    chips: ["Education"],
  },
  {
    kind: "side",
    title: "Design Team Lead",
    org: "Developers & Coders Club (DCC), NIT Agartala",
    when: "[DCC_TENURE]",
    bullets: [],
    chips: ["Design", "Leadership"],
  },
  {
    kind: "side",
    title: "Core Team Member",
    org: "Entrepreneurship Cell (E-Cell), NIT Agartala",
    when: "[ECELL_TENURE]",
    bullets: [],
    chips: ["Product", "Community"],
  },
  {
    kind: "main",
    title: "UI/UX Trainee (Internship)",
    org: "Techugo",
    when: "[TECHUGO_DATES]",
    bullets: [
      "Created user-friendly wireframes and interactive Figma prototypes with senior designers, keeping the design system consistent.",
      "Helped improve UI layouts and the overall user experience.",
    ],
    chips: ["Figma", "Prototyping", "UX"],
  },
  {
    kind: "side",
    title: "Vice-President",
    org: "CODE, IIIT Agartala",
    when: "[CODE_VP_TENURE]",
    bullets: [],
    chips: ["Teaching", "Leadership"],
  },
  {
    kind: "main",
    title: "Product Management Intern",
    org: "Darwix AI",
    when: "[DARWIX_DATES]",
    bullets: ["Conversational AI for the BFSI sector.", "[DARWIX_IMPACT_1]", "[DARWIX_IMPACT_2]"],
    chips: ["Product", "Conversational AI", "BFSI"],
  },
  {
    kind: "main",
    title: "LogStream & GraphSTL",
    org: "Independent projects",
    when: "[PROJECTS_YEAR]",
    bullets: [
      "Real-time log ingestion pipeline: Fastify, Redis, ClickHouse, WebSocket.",
      "Header-only C++17 graph library: 12 algorithms, 46 tests in CI.",
    ],
    chips: ["Systems", "C++", "Node.js"],
    href: "#missions",
  },
  {
    kind: "main",
    title: "Graduation",
    org: "IIIT Agartala",
    when: "2026",
    bullets: [],
    chips: ["Class of 2026"],
  },
];

export const certifications = [
  {
    name: "Data Analytics Essentials",
    issuer: "Cisco",
    href: "https://drive.google.com/file/d/1FmSO6kKFkt1RUt018fulLtYQsHKR6Ofv/view",
  },
  {
    name: "Software Engineering Virtual Experience",
    issuer: "JPMorgan Chase & Co.",
    href: "https://drive.google.com/file/d/1N7FjSyJYpGzh30IKRogeFL202-ck7kGV/view",
  },
  {
    name: "Azure Cloud Career Boost Challenge",
    issuer: "Microsoft",
    href: "https://drive.google.com/file/d/11IwQh9sSWQrdHO2se2QvOhpCZApR5v5k/view",
  },
] as const;
