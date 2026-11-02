// Sigils — original geometric marks for the five disciplines. 24px grid, 1.5 stroke.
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

export const disciplineSigils = {
  direction: SigilDirection,
  structure: SigilStructure,
  form: SigilForm,
  record: SigilRecord,
  transmission: SigilTransmission,
} as const;
