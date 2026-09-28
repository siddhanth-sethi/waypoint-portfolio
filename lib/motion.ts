// motion — timing tokens (brief §7.2). The single source for every duration, ease, spring and stagger.

export const dur = { micro: 0.15, ui: 0.3, reveal: 0.7, section: 0.9, cinematic: 1.4 } as const;

export const ease = {
  out: "cubic-bezier(0.16, 1, 0.3, 1)",
  inOut: "cubic-bezier(0.65, 0, 0.35, 1)",
  snap: "cubic-bezier(0.2, 0.9, 0.1, 1)",
} as const;

/** The same curves as tuples, for Motion's `ease` option. */
export const easeArr = {
  out: [0.16, 1, 0.3, 1],
  inOut: [0.65, 0, 0.35, 1],
  snap: [0.2, 0.9, 0.1, 1],
} as const satisfies Record<keyof typeof ease, readonly [number, number, number, number]>;

export const spring = {
  ui: { type: "spring", stiffness: 320, damping: 32 },
  soft: { type: "spring", stiffness: 140, damping: 22 },
} as const;

export const stagger = { tight: 0.04, base: 0.06, loose: 0.1 } as const;
