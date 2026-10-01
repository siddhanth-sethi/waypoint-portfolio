// scanRegistry — what Scan Mode says about each part of the page (brief §9.4): the real component, what
// it does and how, and where its data comes from. Elements opt in with data-scan="<key>". Facts here are
// checked against the code; keep them true when the code changes.

export type ScanEntry = {
  name: string;
  purpose: string;
  stack: string;
  /** Data source; {live}, {synced} are filled from the element's data attributes. */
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
  attunements: {
    name: "About.tsx · Attunements",
    purpose: "Six disciplines with proof links; hovering lights a sigil stone in the world",
    stack: "Native <details> · window event → WebGL",
  },
  missions: {
    name: "MissionIndex.tsx",
    purpose: "Split index; selection works with no JS",
    stack: "Radio inputs + :has() · motion layer adds hover-select",
  },
  "logstream-sim": {
    name: "LogStreamSim.tsx",
    purpose: "LogPort's limiter, queue, worker retries and socket as a state machine",
    stack: "Canvas 2D · lib/sims/logstream.ts (unit-tested)",
    data: "Constants read from LogPort's source",
  },
  "graphstl-sim": {
    name: "GraphSTLSim.tsx",
    purpose: "GraphSTL's 10 algorithms, run for real and stepped as generators",
    stack: "SVG · lib/graph/algorithms.ts (cross-checked on 200 random graphs)",
  },
  leetcode: {
    name: "Ranked · LeetCode",
    purpose: "Contest rating, solved counts, rating history",
    stack: "Server fetch · zod-validated",
    data: "← /api/stats/leetcode · ISR 1h · {live} · synced {synced}",
  },
  github: {
    name: "Ranked · GitHub",
    purpose: "Contribution calendar, repos, languages",
    stack: "Server fetch · zod-validated",
    data: "← /api/stats/github · ISR 1h · {live} · synced {synced}",
  },
  journey: {
    name: "Journey.tsx",
    purpose: "Route line drawn as you scroll; nodes pop as it arrives",
    stack: "GSAP ScrollTrigger · server-rendered nodes",
  },
  "commission-form": {
    name: "CommissionForm.tsx",
    purpose: "Posts before hydration; honeypot; 3 sends per IP per 10 min",
    stack: "React 19 server action → Resend REST",
  },
  loadout: {
    name: "Loadout.tsx",
    purpose: "The resume as an inventory screen; no skill bars or percentages",
    stack: "RSC",
  },
  "game-covers": {
    name: "GameCover.tsx",
    purpose: "Original covers; no game art, logos or fonts",
    stack: "Seeded generative SVG",
  },
  contact: {
    name: "Contact.tsx",
    purpose: "One-click email, copy, profiles; real build footer",
    stack: "RSC · commit hash at build time",
  },
};
