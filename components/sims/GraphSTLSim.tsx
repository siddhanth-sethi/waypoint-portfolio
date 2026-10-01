// GraphSTLSim — "Constellation Pathfinder", inspired by star charts and debugger step-through: GraphSTL's
// algorithms run for real (lib/graph/algorithms.ts) on a seeded constellation, and the matching C++ line
// lights up at every step (brief §10.03). SVG, so every star is a keyboard-operable button.
"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { graphSim as t } from "@/content/sims";
import {
  aStar,
  bellmanFord,
  bfs,
  dfs,
  dijkstra,
  drain,
  floydWarshall,
  kahnTopoSort,
  kosarajuScc,
  kruskalMst,
  tarjanScc,
  type AlgorithmId,
  type Step,
} from "@/lib/graph/algorithms";
import { constellation } from "@/lib/graph/constellation";
import { ALGORITHM_ORDER, excerpts } from "@/lib/graph/excerpts";
import { prefersReducedMotion } from "@/lib/hooks";
import { unlock } from "@/lib/progress";
import { useScan } from "@/lib/scan";
import { Readout, SimButton } from "./ui";

type Run = { steps: Step[]; summary: string; ms: number };

function execute(
  id: AlgorithmId,
  c: ReturnType<typeof constellation>,
  src: string,
  dst: string,
): Run {
  const g = c.graph;
  const make = () => {
    switch (id) {
      case "bfs":
        return bfs(g, src);
      case "dfs":
        return dfs(g, src);
      case "dijkstra":
        return dijkstra(g, src, dst);
      case "a_star":
        return aStar(g, src, dst, c.h);
      case "bellman_ford":
        return bellmanFord(g, src, dst);
      case "floyd_warshall":
        return floydWarshall(g, [src, dst]);
      case "kruskal_mst":
        return kruskalMst(g);
      case "tarjan_scc":
        return tarjanScc(g);
      case "kosaraju_scc":
        return kosarajuScc(g);
      case "kahn_topo_sort":
        return kahnTopoSort(g);
    }
  };
  const { steps, result } = drain(make() as Generator<Step, unknown>);
  // Real timing of the TypeScript run: the whole algorithm, averaged over repeats.
  const reps = 25;
  const t0 = performance.now();
  for (let i = 0; i < reps; i++) drain(make() as Generator<Step, unknown>);
  const ms = (performance.now() - t0) / reps;

  const r = t.result;
  let summary = "";
  const res = result as Record<string, unknown>;
  if (Array.isArray(result)) {
    if (id.endsWith("scc"))
      summary = `${(result as string[][]).length} ${r.sccs.toLowerCase()}: ${(result as string[][]).map((x) => `{${x.join(",")}}`).join(" ")}`;
    else
      summary = (result as string[]).length
        ? `${r.order}: ${(result as string[]).join(" → ")}`
        : r.cycle;
  } else if ("total" in res) summary = `${r.mst} ${res.total}`;
  else if ("dist" in res) {
    const fw = result as ReturnType<typeof floydWarshall> extends Generator<Step, infer R>
      ? R
      : never;
    const p = fw.path(src, dst);
    summary = fw.hasNegativeCycle
      ? r.negative
      : p.length
        ? `${r.path} ${p.join(" → ")} · ${r.cost} ${fw.dist[src][dst]}`
        : r.unreachable;
  } else {
    const pr = result as { cost: number; path: string[]; negativeCycle?: boolean };
    summary = pr.negativeCycle
      ? r.negative
      : pr.path.length
        ? `${r.path} ${pr.path.join(" → ")} · ${r.cost} ${pr.cost}`
        : r.unreachable;
  }
  return { steps, summary, ms };
}

const GROUP = ["var(--accent)", "var(--accent-3)", "var(--accent-2)", "var(--text)"];

export default function GraphSTLSim() {
  const wrap = useRef<HTMLDivElement>(null);
  const [compact, setCompact] = useState(false);
  const [seed, setSeed] = useState(7);
  const [directed, setDirected] = useState(false);
  const [algo, setAlgo] = useState<AlgorithmId>("dijkstra");
  const c = useMemo(
    () =>
      compact ? constellation(seed, 8, directed, 600, 560) : constellation(seed, 11, directed),
    [seed, directed, compact],
  );
  const farthest = (from: string) =>
    [...c.stars].sort((a, b) => c.h(from, b.id) - c.h(from, a.id))[0]?.id ?? from;
  const [ends, setEnds] = useState<{ src: string; dst: string } | null>(null);
  const src = ends?.src && c.graph.nodes.includes(ends.src) ? ends.src : "A";
  const dst = ends?.dst && c.graph.nodes.includes(ends.dst) ? ends.dst : farthest(src);
  const [picking, setPicking] = useState<"src" | "dst">("src");

  const ex = excerpts[algo];
  const blocked = !!ex.directedOnly && !directed;
  const run = useMemo(
    () => (blocked ? null : execute(algo, c, src, dst)),
    [algo, c, src, dst, blocked],
  );
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(() => !prefersReducedMotion());
  const [speed, setSpeed] = useState(4);
  const scan = useScan().on;

  // Every change that produces a new run restarts playback (autoplay unless reduced motion).
  const restart = () => {
    setI(0);
    setPlaying(!prefersReducedMotion());
  };

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => {
      const next = e.contentRect.width < 560;
      setCompact((was) => {
        if (was !== next) restart();
        return next;
      });
    });
    ro.observe(wrap.current!);
    return () => ro.disconnect();
  }, []);

  const total = run?.steps.length ?? 0;
  const atEnd = !!run && i >= total - 1;
  const isPlaying = playing && !atEnd;

  // Playback: advances `speed` steps per second while visible; stops by itself on the last step.
  useEffect(() => {
    if (!isPlaying || !run) return;
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(wrap.current!);
    const id = window.setInterval(() => {
      if (!visible || document.hidden) return;
      setI((x) => Math.min(run.steps.length - 1, x + 1));
    }, 1000 / speed);
    return () => {
      clearInterval(id);
      io.disconnect();
    };
  }, [isPlaying, run, speed]);
  useEffect(() => {
    if (atEnd && algo === "a_star") unlock("pathfinder");
  }, [atEnd, algo]);

  const step = run?.steps[Math.min(i, total - 1)];
  const visited = new Set(step?.visited);
  const frontier = new Set(step?.frontier);
  const litNodes = new Set(step?.lit?.nodes);
  const litEdges = new Set(step?.lit?.edges.map(([a, b]) => `${a}${b}`));
  const groupOf = new Map<string, number>();
  step?.groups?.forEach((g, gi) => g.forEach((n) => groupOf.set(n, gi)));
  const at = new Map(c.stars.map((s) => [s.id, s]));
  const W = compact ? 600 : 1000;

  const pick = (id: string) => {
    if (ex.needs === "none") return;
    restart();
    if (ex.needs === "source" || picking === "src") {
      setEnds({ src: id, dst: id === dst ? farthest(id) : dst });
      if (ex.needs === "path") setPicking("dst");
    } else {
      if (id !== src) setEnds({ src, dst: id });
      setPicking("src");
    }
  };
  const onStarKey = (e: KeyboardEvent, id: string) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      pick(id);
    }
  };
  const edgeLit = (a: string, b: string) =>
    litEdges.has(`${a}${b}`) || (!directed && litEdges.has(`${b}${a}`));
  const edgeNow = (a: string, b: string) =>
    !!step?.edge &&
    ((step.edge[0] === a && step.edge[1] === b) ||
      (!directed && step.edge[0] === b && step.edge[1] === a));

  return (
    <div ref={wrap} className="sim" data-scan="graphstl-sim">
      <p className="sr-only">{t.summary}</p>

      <div className="flex flex-wrap items-center gap-2">
        <label className="type-label text-text-muted flex items-center gap-2">
          <span className="sr-only">{t.controls.algorithm}</span>
          <select
            value={algo}
            onChange={(e) => {
              setAlgo(e.target.value as AlgorithmId);
              restart();
            }}
            className="type-label bg-bg-elev text-text border-line-strong min-h-11 cursor-pointer border px-2 lg:min-h-9"
          >
            {ALGORITHM_ORDER.map((id) => (
              <option key={id} value={id}>
                {excerpts[id].label}
              </option>
            ))}
          </select>
        </label>
        <SimButton
          pressed={isPlaying}
          onClick={() => {
            if (atEnd) setI(0);
            setPlaying(!isPlaying);
          }}
          disabled={!run}
        >
          {isPlaying ? t.controls.pause : t.controls.play}
        </SimButton>
        <SimButton
          onClick={() => {
            setPlaying(false);
            setI((x) => Math.min(total - 1, x + 1));
          }}
          disabled={!run || atEnd}
        >
          {t.controls.step}
        </SimButton>
        <SimButton
          onClick={() => {
            setPlaying(false);
            setI(0);
          }}
          disabled={!run}
        >
          {t.controls.reset}
        </SimButton>
        <SimButton
          onClick={() => {
            setSeed((s) => (s * 48271) % 2147483647);
            restart();
          }}
        >
          {t.controls.newGraph}
        </SimButton>
        <SimButton
          pressed={directed}
          onClick={() => {
            setDirected((d) => !d);
            restart();
          }}
        >
          {t.controls.directed}
        </SimButton>
        <label className="type-label text-text-muted ml-auto flex items-center gap-2">
          {t.controls.speed}
          <input
            type="range"
            min={1}
            max={12}
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="hud-range min-h-11 w-24 cursor-pointer"
          />
        </label>
      </div>

      <svg viewBox={`0 0 ${W} 560`} className="mt-4 block w-full" role="group" aria-label={t.title}>
        <defs>
          <marker
            id="gs-arrow"
            viewBox="0 0 10 10"
            refX="22"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M0 0 L10 5 L0 10 z" fill="var(--text-muted)" />
          </marker>
        </defs>
        {c.graph.edges.map(([a, b, w]) => {
          const A = at.get(a)!;
          const B = at.get(b)!;
          const lit = edgeLit(a, b);
          const now = edgeNow(a, b);
          return (
            <g key={`${a}${b}`}>
              <line
                x1={A.x}
                y1={A.y}
                x2={B.x}
                y2={B.y}
                stroke={lit ? "var(--accent)" : now ? "var(--accent-3)" : "var(--line-strong)"}
                strokeWidth={lit ? 2.5 : now ? 2 : 1}
                markerEnd={directed ? "url(#gs-arrow)" : undefined}
              />
              <text
                x={(A.x + B.x) / 2}
                y={(A.y + B.y) / 2 - 6}
                textAnchor="middle"
                className="font-mono"
                fontSize={compact ? 20 : 13}
                fill={lit ? "var(--accent)" : "var(--text-muted)"}
              >
                {w}
              </text>
            </g>
          );
        })}
        {c.stars.map((s) => {
          const isSrc = ex.needs !== "none" && s.id === src;
          const isDst = ex.needs === "path" && s.id === dst;
          const g = groupOf.get(s.id);
          const cur = step?.current === s.id;
          const fill =
            g !== undefined
              ? GROUP[g % GROUP.length]
              : litNodes.has(s.id) || cur
                ? "var(--accent)"
                : frontier.has(s.id)
                  ? "var(--accent-3)"
                  : visited.has(s.id)
                    ? "var(--text-muted)"
                    : "var(--text)";
          const role = [
            isSrc && "source",
            isDst && "target",
            visited.has(s.id) && "visited",
            frontier.has(s.id) && "in frontier",
          ]
            .filter(Boolean)
            .join(", ");
          return (
            <g
              key={s.id}
              transform={`translate(${s.x} ${s.y})`}
              role="button"
              tabIndex={ex.needs === "none" ? -1 : 0}
              aria-label={`Star ${s.id}${role ? `, ${role}` : ""}`}
              onClick={() => pick(s.id)}
              onKeyDown={(e) => onStarKey(e, s.id)}
              className="cursor-pointer outline-none [&:focus-visible>circle:first-child]:stroke-[var(--accent-3)]"
            >
              <circle
                r={compact ? 30 : 20}
                fill="transparent"
                stroke="transparent"
                strokeWidth={2}
              />
              {(frontier.has(s.id) || cur) && (
                <circle r={cur ? 16 : 12} fill="none" stroke={fill} strokeOpacity={0.5} />
              )}
              <circle
                r={cur ? 7 : 5}
                fill={fill}
                style={{
                  filter: cur || litNodes.has(s.id) ? `drop-shadow(0 0 6px ${fill})` : undefined,
                }}
              />
              <text
                x={12}
                y={-10}
                className="font-mono"
                fontSize={compact ? 24 : 15}
                fill="var(--text)"
              >
                {s.id}
                {g !== undefined ? (
                  <tspan fill={fill} fontSize={compact ? 18 : 11}>{` ${g + 1}`}</tspan>
                ) : null}
              </text>
              {(isSrc || isDst) && (
                <text
                  x={12}
                  y={18}
                  className="font-mono"
                  fontSize={compact ? 18 : 11}
                  fill="var(--accent)"
                >
                  {isSrc ? "SRC" : "DST"}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <p className="type-label text-text-muted mt-2">
        {ex.needs === "none"
          ? ""
          : ex.needs === "path"
            ? `${t.clickHint} · ${picking === "src" ? t.controls.source : t.controls.target}`
            : t.controls.source}
      </p>

      <dl className="border-line mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t pt-4 sm:grid-cols-5">
        <Readout label={t.readouts.nodes} value={c.graph.nodes.length} />
        <Readout label={t.readouts.edges} value={c.graph.edges.length} />
        <Readout
          label={t.readouts.complexity}
          value={ex.complexity}
          className="col-span-2 sm:col-span-1"
        />
        <Readout
          label={t.readouts.steps}
          value={run ? `${Math.min(i + 1, total)} / ${total}` : "—"}
        />
        <Readout
          label={t.readouts.time}
          value={run ? `${run.ms < 0.01 ? "<0.01" : run.ms.toFixed(2)} ms` : "—"}
        />
      </dl>

      <p className="mt-3 text-sm" aria-live="polite">
        {blocked ? (
          <span className="text-accent-2">◆ {t.directedOnly}</span>
        ) : (
          <>
            <span className="text-text-muted font-mono">{step?.note}</span>
            {atEnd && <span className="text-accent ml-3">{run?.summary}</span>}
          </>
        )}
      </p>

      <figure className="border-line mt-4 border">
        <figcaption className="type-label text-text-muted border-line flex justify-between gap-4 border-b px-3 py-2">
          <span>C++ · GraphSTL</span>
          <span>{t.excerptNote}</span>
        </figcaption>
        <pre className="overflow-x-auto px-0 py-2 font-mono text-[12px] leading-[1.7]">
          <code>
            <span className="text-text-muted block px-3">{`custom_stl::graph<char, int, ${directed}> g;  // ${directed ? "directed" : "undirected"}`}</span>
            <span className="text-accent block px-3">{ex.call(src, dst)}</span>
            <span className="block h-2" />
            {ex.code.map((line, n) => {
              const on = !blocked && step?.line === n;
              return (
                <span
                  key={n}
                  aria-current={on ? "step" : undefined}
                  className={`block border-l-2 px-3 whitespace-pre ${on ? "border-accent bg-line text-text" : "text-text-muted border-transparent"}`}
                >
                  {line || " "}
                </span>
              );
            })}
          </code>
        </pre>
      </figure>
      {scan && <p className="type-label text-accent-3 mt-3">{t.scan}</p>}
      <p className="type-label text-text-muted mt-3 opacity-80">{t.honesty}</p>
    </div>
  );
}
