// ui — microcopy shared by the frame and overlays.

export const ui = {
  recruiterMode: "Recruiter mode",
  exploreFull: "Explore full experience",
  skipToContent: "Skip to content",
  notFound: {
    kicker: "// 404 · page not found",
    title: "You've wandered off the map.",
    action: "Back to home",
    hint: "Page not found",
  },
  monogram: "SS",
  /** Read after the visible "SS", so the link's accessible name contains its visible text (WCAG 2.5.3). */
  home: "Siddhanth Sethi, home",
  theme: { night: "Night", day: "Day", toDay: "switch to day", toNight: "switch to night" },
} as const;
