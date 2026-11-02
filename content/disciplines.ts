// disciplines — the five things Siddhanth does, each with proof (brief §10.02, trimmed in D-061). One-line
// summaries other than STRUCTURE are drafts (CONTENT_TODO §15).
import type { z } from "zod";
import type { discipline } from "./schema";

export const disciplines: z.input<typeof discipline>[] = [
  {
    id: "direction",
    name: "Direction",
    discipline: "Product management",
    line: "Decides what is worth building before anything is built.",
    proof: [
      { text: "Product Management Intern, Darwix AI: conversational AI for the BFSI sector" },
      { text: "Core Team Member, Entrepreneurship Cell (E-Cell), NIT Agartala" },
    ],
  },
  {
    id: "structure",
    name: "Structure",
    discipline: "Full-stack & systems",
    line: "Builds systems that fail gracefully.",
    proof: [
      {
        text: "LogPort: Fastify → Redis → ClickHouse ingestion with backoff and a dead-letter queue",
        href: "/work/logport",
      },
      {
        text: "GraphSTL: header-only C++17 graph library, 12 algorithms, 46 tests in CI",
        href: "/work/graphstl",
      },
    ],
  },
  {
    id: "form",
    name: "Form",
    discipline: "UI/UX design",
    line: "Makes the complicated feel obvious.",
    proof: [
      { text: "UI/UX Trainee, Techugo: wireframes and interactive Figma prototypes" },
      { text: "Design Team Lead, Developers & Coders Club (DCC), NIT Agartala" },
      { text: "This site: designed and built end to end" },
    ],
  },
  {
    id: "record",
    name: "Record",
    discipline: "Writing & research",
    line: "Writes the manual so others can build on it.",
    proof: [{ text: "[ARTICLE_LIST]" }],
  },
  {
    id: "transmission",
    name: "Transmission",
    discipline: "Teaching",
    line: "Explains it until it clicks.",
    proof: [
      { text: "Vice-President, CODE, IIIT Agartala" },
      { text: "Design Team Lead, DCC, NIT Agartala" },
    ],
  },
];

/** Opening statement for About (brief §10.02 direction). Draft: `[ABOUT_STATEMENT]`. */
export const aboutStatement =
  "I'm a CS engineer from IIIT Agartala who works across the whole product: deciding what to build, designing how it feels, engineering how it scales, and explaining it so others can build on it.";
