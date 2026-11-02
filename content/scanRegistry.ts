// scanRegistry — what Scan Mode says about each part of the page (brief §9.4): the real component, what
// it does and how, and where its data comes from. Elements opt in with data-scan="<key>". Facts here are
// checked against the code; keep them true when the code changes.

export type ScanEntry = {
  name: string;
  purpose: string;
  stack: string;
  /** Data source, when the component shows data that isn't in the page's own copy. */
  data?: string;
};

export const scanRegistry: Record<string, ScanEntry> = {
  hero: {
    name: "Hero.tsx",
    purpose: "Server-rendered name fitted to its column",
    stack: "RSC · CSS container queries · 0 JS",
  },
  "role-cycler": {
    name: "RoleCycler.tsx",
    purpose: "Decodes the next role every 2.2s; screen readers get the full list",
    stack: "Client island · rAF scramble",
  },
  rail: {
    name: "Rail.tsx",
    purpose: "Scroll progress ticks",
    stack: "CSS scroll-driven animation · no JS",
  },
  statement: {
    name: "WordFill.tsx",
    purpose: "Words fill 18% → 100% ink as you scroll",
    stack: "GSAP ScrollTrigger scrub · rendered at full ink without JS",
  },
  disciplines: {
    name: "About.tsx · Disciplines",
    purpose: "Five disciplines with proof; hovering lights a stone in the world",
    stack: "Native <details> · window event → WebGL",
  },
  facts: {
    name: "About.tsx · Facts",
    purpose: "Education, roles and LeetCode standing",
    stack: "RSC · ISR 1h",
    data: "← LeetCode GraphQL, server-side · zod-validated · snapshot fallback",
  },
  work: {
    name: "ProjectIndex.tsx",
    purpose: "Split index; selection works with no JS",
    stack: "Radio inputs + :has() · motion layer adds hover-select",
  },
  "logport-sim": {
    name: "LogPortSim.tsx",
    purpose: "LogPort's limiter, queue, worker retries and socket as a state machine",
    stack: "Canvas 2D · lib/sims/logport.ts (unit-tested)",
    data: "Constants read from LogPort's source",
  },
  "graphstl-sim": {
    name: "GraphSTLSim.tsx",
    purpose: "GraphSTL's 10 algorithms, run for real and stepped as generators",
    stack: "SVG · lib/graph/algorithms.ts (cross-checked on 200 random graphs)",
  },
  skills: {
    name: "Skills.tsx",
    purpose: "Core skills with where each was used; no skill bars or percentages",
    stack: "RSC",
  },
  contact: {
    name: "Contact.tsx",
    purpose: "One-click email, copy and profiles",
    stack: "RSC · one client island for copy",
  },
};
