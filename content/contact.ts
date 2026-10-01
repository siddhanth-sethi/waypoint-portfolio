// contact — Final Waypoint copy (brief §10.11).

export const contact = {
  heading: "Let's build something.",
  /** Filled in by the motion layer when the visitor reaches the end; hidden until then. */
  session: "You explored {n}/{total} waypoints in {time}",
  marquee: ["Available for full-time roles", "Open for commissions"],
  /** Opens the full experience with Scan Mode on (brief §9.4). */
  howBuilt: { label: "How this site is built", href: "/?scan=1" },
  credits: [
    ["Design, engineering, writing", "Siddhanth Sethi"],
    ["Built with", "Next.js · React · Tailwind CSS · GSAP"],
    ["World", "Procedural"],
    ["Type", "Unbounded · Geist · Geist Mono"],
    ["", "Thanks for playing."],
  ] as [string, string][],
};
