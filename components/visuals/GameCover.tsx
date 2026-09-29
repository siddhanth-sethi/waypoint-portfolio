// GameCover — an original, generative typographic cover for a "save file" (brief §10.10). Seeded, so
// it is stable across renders. Palette tokens only; no game art, logos or fonts (Hard Rule 3).

function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32;
}

const inks = ["var(--accent)", "var(--accent-2)", "var(--accent-3)"];

export function GameCover({ seed, initial }: { seed: number; initial: string }) {
  const r = rng(seed);
  const ink = inks[seed % 3];
  const rings = Array.from({ length: 5 }, () => ({
    cx: 20 + r() * 60,
    cy: 20 + r() * 60,
    rr: 8 + r() * 30,
  }));
  const lines = Array.from({ length: 9 }, (_, i) => ({
    y: 10 + i * 10 + r() * 4,
    w: 30 + r() * 60,
  }));
  return (
    <svg viewBox="0 0 100 100" className="block aspect-square w-full" aria-hidden="true">
      <rect width="100" height="100" fill="var(--bg)" />
      {lines.map((l, i) => (
        <line
          key={i}
          x1="0"
          x2={l.w}
          y1={l.y}
          y2={l.y}
          stroke="var(--line-strong)"
          strokeWidth="0.5"
        />
      ))}
      {rings.map((c, i) => (
        <circle
          key={i}
          cx={c.cx}
          cy={c.cy}
          r={c.rr}
          fill="none"
          stroke={ink}
          strokeOpacity={0.25 + i * 0.12}
          strokeWidth="0.6"
        />
      ))}
      <text
        x="8"
        y="92"
        fill="var(--text)"
        style={{ font: "800 38px var(--font-unbounded)", letterSpacing: "-0.02em" }}
      >
        {initial}
      </text>
    </svg>
  );
}
