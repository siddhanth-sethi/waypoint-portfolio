// attunements — the six disciplines (brief §10.02). Passives other than STRUCTURE are drafts (CONTENT_TODO §15).
import type { z } from "zod";
import type { attunement } from "./schema";

export const attunements: z.input<typeof attunement>[] = [
  {
    id: "direction",
    name: "Direction",
    discipline: "Product management",
    passive: "Decides what is worth building before anything is built.",
    proof: [
      {
        text: "Product Management Intern, Darwix AI: conversational AI for the BFSI sector",
        href: "#journey",
      },
      { text: "Core Team Member, Entrepreneurship Cell (E-Cell), NIT Agartala", href: "#journey" },
    ],
  },
  {
    id: "structure",
    name: "Structure",
    discipline: "Full-stack & systems",
    passive: "Builds systems that fail gracefully.",
    proof: [
      {
        text: "LogStream: Fastify → Redis → ClickHouse ingestion with backoff and a dead-letter queue",
        href: "/work/logstream",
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
    passive: "Makes the complicated feel obvious.",
    proof: [
      {
        text: "UI/UX Trainee, Techugo: wireframes and interactive Figma prototypes",
        href: "#journey",
      },
      { text: "Design Team Lead, Developers & Coders Club (DCC), NIT Agartala", href: "#journey" },
      { text: "This site: designed and built end to end" },
    ],
  },
  {
    id: "record",
    name: "Record",
    discipline: "Writing & research",
    passive: "Writes the manual so others can build on it.",
    proof: [{ text: "[ARTICLE_LIST]" }],
  },
  {
    id: "transmission",
    name: "Transmission",
    discipline: "Teaching",
    passive: "Explains it until it clicks.",
    proof: [
      { text: "Vice-President, CODE, IIIT Agartala", href: "#training" },
      { text: "Design Team Lead, DCC, NIT Agartala", href: "#training" },
    ],
  },
  {
    id: "play",
    name: "Play",
    discipline: "Gaming",
    passive: "Studies great games for what they teach about design.",
    proof: [
      { text: "Off-Duty: what five games taught him about building products", href: "#off-duty" },
    ],
  },
];

/** Opening statement for Character Sheet (brief §10.02 direction). Draft: `[ABOUT_STATEMENT]`. */
export const aboutStatement =
  "I'm a CS engineer from IIIT Agartala who works across the whole product: deciding what to build, designing how it feels, engineering how it scales, and explaining it so others can build on it.";
