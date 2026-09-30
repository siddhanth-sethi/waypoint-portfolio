// achievements — quiet rewards for exploring (brief §9.7). `available` marks the ones whose feature exists;
// the rest switch on in the phase that builds their mechanic and are never shown before then.

export type Achievement = { id: string; title: string; description: string; available: boolean };

export const achievements: Achievement[] = [
  {
    id: "first-steps",
    title: "First Steps",
    description: "Left the vista and started exploring.",
    available: true,
  },
  {
    id: "cartographer",
    title: "Cartographer",
    description: "Opened the waypoint map.",
    available: true,
  },
  {
    id: "completionist",
    title: "Completionist",
    description: "Visited every waypoint.",
    available: true,
  },
  { id: "old-school", title: "Old School", description: "↑ ↑ ↓ ↓ ← → ← → B A", available: true },
  { id: "curious-mind", title: "Curious Mind", description: "Used Scan Mode.", available: false },
  {
    id: "stress-test",
    title: "Stress Test",
    description: "Killed the worker in the LogStream simulation.",
    available: false,
  },
  {
    id: "pathfinder",
    title: "Pathfinder",
    description: "Ran A* in the GraphSTL simulation.",
    available: false,
  },
  { id: "well-read", title: "Well Read", description: "Opened an article.", available: false },
  {
    id: "shatterproof",
    title: "Shatterproof",
    description: "Shattered the crystal.",
    available: false,
  },
  {
    id: "photographer",
    title: "Photographer",
    description: "Took a photo in Photo Mode.",
    available: false,
  },
];
