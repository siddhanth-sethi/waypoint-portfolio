// StaticVista — procedural blue-hour backdrop + wireframe crystal. Stand-in for the WebGL world (Phase 4)
// and the look of the no-WebGL fallback. Original geometry; no textures, no game assets.
import { hero } from "@/content/hero";

export function StaticVista({ scrim = true }: { scrim?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="static-vista pointer-events-none absolute inset-x-0 top-0 -z-10 h-[100dvh] min-h-[640px] overflow-hidden"
    >
      <div
        className="absolute inset-0 transition-[background] duration-1000"
        style={{
          background: `
            radial-gradient(70% 55% at 72% 38%, color-mix(in oklab, var(--accent-3) 22%, transparent), transparent 70%),
            radial-gradient(90% 60% at 20% 110%, var(--atmos-low), transparent 70%),
            radial-gradient(120% 80% at 50% -10%, var(--atmos-mid), transparent 65%),
            linear-gradient(180deg, var(--atmos-top), var(--bg) 92%)`,
        }}
      />
      {/* Cloud sea: soft stacked bands, kept clear of the bottom edge so the next section never sits on one. */}
      {[0, 1, 2].map((k) => (
        <div
          key={k}
          className="absolute inset-x-[-10%] rounded-[50%] blur-2xl"
          style={{
            bottom: `${16 + k * 9}%`,
            height: `${34 - k * 6}%`,
            background: `color-mix(in oklab, var(--text) ${7 - k * 2}%, transparent)`,
          }}
        />
      ))}
      <Crystal />
      <div
        className="absolute inset-x-0 bottom-0 h-1/2"
        style={{ background: "linear-gradient(180deg, transparent 0%, var(--bg) 70%)" }}
      />
      {/* Left scrim keeps the HUD text independent of the world (brief §5.2). On the home page the
          Backdrop's scrim does this job, so it also covers the live world. */}
      {scrim && (
        <div
          className="absolute inset-y-0 left-0 w-full lg:w-[62%]"
          style={{
            background:
              "linear-gradient(90deg, var(--bg) 0%, color-mix(in oklab, var(--bg) 70%, transparent) 55%, transparent)",
          }}
        />
      )}
    </div>
  );
}

function Crystal() {
  // An elongated bipyramid with an offset girdle, drawn as facets.
  const top = [300, 40];
  const bottom = [300, 470];
  const girdle = [
    [205, 250],
    [262, 222],
    [352, 228],
    [398, 262],
    [336, 292],
    [240, 286],
  ] as const;
  const front = [0, 5, 4, 3];
  return (
    <svg
      viewBox="0 0 700 600"
      className="absolute top-[14%] right-[-18%] h-[58vh] max-h-[640px] opacity-55 sm:right-[-6%] sm:opacity-80 lg:top-[18%] lg:right-[8%] lg:h-[64vh] lg:opacity-100"
    >
      <defs>
        <linearGradient id="facet" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--accent)" stopOpacity=".28" />
          <stop offset=".5" stopColor="var(--accent-3)" stopOpacity=".12" />
          <stop offset="1" stopColor="var(--accent-2)" stopOpacity=".3" />
        </linearGradient>
      </defs>
      <g
        stroke="var(--text)"
        strokeOpacity=".55"
        strokeWidth="1"
        fill="none"
        vectorEffect="non-scaling-stroke"
      >
        {front.map((a, i) => {
          const b = front[i + 1];
          if (b === undefined) return null;
          return (
            <g key={i}>
              <path d={`M${top} L${girdle[a]} L${girdle[b]} Z`} fill="url(#facet)" />
              <path
                d={`M${bottom} L${girdle[a]} L${girdle[b]} Z`}
                fill="url(#facet)"
                fillOpacity=".6"
              />
            </g>
          );
        })}
        <path d={`M${girdle.map((p) => p.join(" ")).join(" L")} Z`} strokeOpacity=".3" />
        {girdle.map((p, i) => (
          <path key={i} d={`M${top} L${p} L${bottom}`} strokeOpacity={i < 3 ? 0.18 : 0.4} />
        ))}
      </g>
      {/* Leader line + label (IGLOO), desktop only: from the girdle up and out to the right. */}
      <g className="hidden lg:inline" stroke="var(--text-muted)" fill="none">
        <path
          d="M398 262 L452 150 H590"
          strokeWidth="1"
          className="leader-draw"
          strokeDasharray="260"
          strokeDashoffset="260"
        />
        <path d="M394 262h8M398 258v8" strokeWidth="1" />
      </g>
      <g
        className="hidden lg:inline"
        style={{ font: "500 11px var(--font-geist-mono)", letterSpacing: "0.08em" }}
      >
        <text x="462" y="140" fill="var(--text)">
          {hero.origin.label.toUpperCase()}
        </text>
        <text x="462" y="172" fill="var(--text-muted)">
          {hero.origin.coords.join(" ")}
        </text>
      </g>
      {/* Plinth */}
      <g stroke="var(--text)" strokeOpacity=".35" fill="none">
        <ellipse cx="300" cy="545" rx="130" ry="18" />
        <ellipse cx="300" cy="545" rx="190" ry="28" strokeOpacity=".15" />
      </g>
    </svg>
  );
}
