// Sigils — original geometric marks for the six Attunements, achievements and the rank tier. 24px grid, 1.5 stroke.
import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;

const base = (props: P) => ({
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "square" as const,
  "aria-hidden": true,
  ...props,
});

/** DIRECTION · Product — a needle inside a diamond: choosing the heading. */
export const SigilDirection = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 2.5 21.5 12 12 21.5 2.5 12Z" />
    <path d="M12 6.5 14 12l-2 5.5L10 12Z" />
  </svg>
);

/** STRUCTURE · Systems — three stacked nodes joined by load-bearing edges. */
export const SigilStructure = (p: P) => (
  <svg {...base(p)}>
    <rect x="9.5" y="3" width="5" height="5" />
    <rect x="3" y="16" width="5" height="5" />
    <rect x="16" y="16" width="5" height="5" />
    <path d="M12 8v4M5.5 16v-4h13v4" />
  </svg>
);

/** FORM · Design — a circle set into a square: proportion. */
export const SigilForm = (p: P) => (
  <svg {...base(p)}>
    <rect x="3.5" y="3.5" width="17" height="17" />
    <circle cx="12" cy="12" r="5.5" />
    <path d="M3.5 3.5 20.5 20.5" strokeOpacity=".45" />
  </svg>
);

/** RECORD · Writing — ruled lines under a chevron: the written page. */
export const SigilRecord = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 4.5h16L12 10Z" />
    <path d="M5 14h14M5 17.5h14M5 21h9" />
  </svg>
);

/** TRANSMISSION · Teaching — waves leaving a point. */
export const SigilTransmission = (p: P) => (
  <svg {...base(p)}>
    <circle cx="5" cy="19" r="1.5" />
    <path d="M5 13a6 6 0 0 1 6 6M5 8a11 11 0 0 1 11 11M5 3a16 16 0 0 1 16 16" />
  </svg>
);

/** PLAY · Gaming — a triangle with an orbit. */
export const SigilPlay = (p: P) => (
  <svg {...base(p)}>
    <path d="M9.5 8v8l6.5-4Z" />
    <ellipse cx="12" cy="12" rx="10" ry="5" transform="rotate(-30 12 12)" />
  </svg>
);

/** Achievement — a four-point star in a chamfered frame. */
export const AchievementSigil = (p: P) => (
  <svg {...base(p)}>
    <path d="M6 2.5h15.5V18L18 21.5H2.5V6Z" />
    <path d="M12 6.5 13.2 10.8 17.5 12 13.2 13.2 12 17.5 10.8 13.2 6.5 12 10.8 10.8Z" />
  </svg>
);

/** Rank tier emblem (LeetCode "Knight") — nested chevrons; pale gold + ice. */
export const RankEmblem = (p: P) => (
  <svg {...base({ viewBox: "0 0 48 48", ...p })}>
    <path d="M24 3 43 14v20L24 45 5 34V14Z" className="text-gold" stroke="currentColor" />
    <path d="M14 20l10 6 10-6M14 27l10 6 10-6" className="text-accent-3" stroke="currentColor" />
    <path d="M24 9v8" className="text-gold" stroke="currentColor" />
  </svg>
);

export const attunementSigils = {
  direction: SigilDirection,
  structure: SigilStructure,
  form: SigilForm,
  record: SigilRecord,
  transmission: SigilTransmission,
  play: SigilPlay,
} as const;
