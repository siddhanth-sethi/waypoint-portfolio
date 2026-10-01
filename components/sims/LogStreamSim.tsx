// LogStreamSim — inspired by mission-control telemetry boards: LogPort's pipeline as a live, operable
// simulation (brief §10.03). Canvas 2D at the display's frame rate, paused offscreen and in hidden tabs;
// every control maps to a real behaviour in lib/sims/logstream.ts. Starts paused with reduced motion.
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { logstreamSim as t } from "@/content/sims";
import { prefersReducedMotion } from "@/lib/hooks";
import { unlock } from "@/lib/progress";
import { useScan } from "@/lib/scan";
import * as sim from "@/lib/sims/logstream";
import { readPalette, Readout, SimButton, type Palette } from "./ui";

type Box = { x: number; y: number; w: number; h: number };
type Layout = { W: number; H: number; nodes: Record<string, Box> };

// Wide: left → right pipeline with the live branch on top. Compact (phones): two columns.
const WIDE: Layout = {
  W: 1000,
  H: 520,
  nodes: {
    "svc-a": { x: 20, y: 150, w: 110, h: 44 },
    "svc-b": { x: 20, y: 250, w: 110, h: 44 },
    "svc-c": { x: 20, y: 350, w: 110, h: 44 },
    api: { x: 200, y: 232, w: 170, h: 80 },
    reject: { x: 230, y: 420, w: 110, h: 44 },
    redis: { x: 440, y: 300, w: 160, h: 86 },
    worker: { x: 650, y: 300, w: 150, h: 86 },
    ch: { x: 850, y: 300, w: 130, h: 86 },
    dlq: { x: 665, y: 440, w: 120, h: 50 },
    pubsub: { x: 440, y: 90, w: 160, h: 60 },
    ws: { x: 650, y: 90, w: 150, h: 60 },
    dash: { x: 850, y: 60, w: 130, h: 120 },
  },
};
const COMPACT: Layout = {
  W: 600,
  H: 760,
  nodes: {
    "svc-a": { x: 30, y: 20, w: 160, h: 50 },
    "svc-b": { x: 220, y: 20, w: 160, h: 50 },
    "svc-c": { x: 410, y: 20, w: 160, h: 50 },
    api: { x: 170, y: 130, w: 260, h: 80 },
    reject: { x: 450, y: 145, w: 120, h: 50 },
    pubsub: { x: 30, y: 280, w: 240, h: 64 },
    redis: { x: 330, y: 270, w: 240, h: 86 },
    ws: { x: 30, y: 420, w: 240, h: 64 },
    worker: { x: 330, y: 410, w: 240, h: 86 },
    dash: { x: 30, y: 560, w: 240, h: 150 },
    ch: { x: 330, y: 550, w: 240, h: 80 },
    dlq: { x: 330, y: 670, w: 240, h: 60 },
  },
};

const EDGE_NODES: Record<sim.EdgeId, [string, string]> = {
  "client-svc-a": ["svc-a", "api"],
  "client-svc-b": ["svc-b", "api"],
  "client-svc-c": ["svc-c", "api"],
  "api-redis": ["api", "redis"],
  "api-reject": ["api", "reject"],
  "api-pubsub": ["api", "pubsub"],
  "pubsub-ws": ["pubsub", "ws"],
  "ws-dash": ["ws", "dash"],
  "redis-worker": ["redis", "worker"],
  "worker-ch": ["worker", "ch"],
  "worker-dlq": ["worker", "dlq"],
};

const centre = (b: Box) => [b.x + b.w / 2, b.y + b.h / 2] as const;

/** Where the segment from a's centre toward b's centre leaves box a. */
function exit(a: Box, b: Box) {
  const [ax, ay] = centre(a);
  const [bx, by] = centre(b);
  const dx = bx - ax;
  const dy = by - ay;
  const s = Math.min(Math.abs(a.w / 2 / (dx || 1e-6)), Math.abs(a.h / 2 / (dy || 1e-6)));
  return [ax + dx * s, ay + dy * s] as const;
}

function chamfer(c: CanvasRenderingContext2D, b: Box, cut = 8) {
  c.beginPath();
  c.moveTo(b.x + cut, b.y);
  c.lineTo(b.x + b.w, b.y);
  c.lineTo(b.x + b.w, b.y + b.h - cut);
  c.lineTo(b.x + b.w - cut, b.y + b.h);
  c.lineTo(b.x, b.y + b.h);
  c.lineTo(b.x, b.y + cut);
  c.closePath();
}

const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

/** What the DOM shows, copied from the engine at most 4× a second (the canvas reads the engine directly). */
function snapshot(s: sim.State) {
  return {
    rate: s.rate,
    alive: s.worker.alive,
    retry: !!s.worker.retry,
    backoffMs: s.worker.backoffMs,
    chDown: s.chDown,
    abused: s.abused,
    connected: s.ws.connected,
    paused: s.dash.paused,
    queue: s.queue,
    rows: s.totals.rows,
    dlq: s.totals.dlq,
    rejected: s.totals.rejected,
    throughput: sim.throughput(s),
    events: s.events.slice(-3).reverse(),
  };
}

/** One engine per mounted simulation, kept outside React's render. */
const engines = new WeakMap<object, sim.State>();

function draw(c: CanvasRenderingContext2D, L: Layout, s: sim.State, p: Palette, scan: boolean) {
  const N = L.nodes;
  c.clearRect(0, 0, L.W, L.H);
  c.lineWidth = 1;
  c.textBaseline = "middle";

  // Edges
  for (const [a, b] of Object.values(EDGE_NODES)) {
    const [x1, y1] = exit(N[a], N[b]);
    const [x2, y2] = exit(N[b], N[a]);
    c.strokeStyle = p.lineStrong;
    c.setLineDash(a === "api" && b === "reject" ? [3, 4] : []);
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
    c.stroke();
  }
  c.setLineDash([]);

  // Nodes
  const label = (b: Box, text: string, sub?: string, tone?: string) => {
    c.fillStyle = tone ?? p.text;
    c.font = `500 12px ${p.mono}`;
    c.fillText(text.toUpperCase(), b.x + 12, b.y + (sub ? 20 : b.h / 2));
    if (sub) {
      c.fillStyle = p.muted;
      c.font = `400 11px ${p.mono}`;
      c.fillText(sub, b.x + 12, b.y + 38);
    }
  };
  const box = (id: string, stroke = p.lineStrong) => {
    chamfer(c, N[id]);
    c.fillStyle = p.elev;
    c.fill();
    c.strokeStyle = stroke;
    c.stroke();
  };

  for (const k of sim.KEYS) {
    box(k, s.abused === k ? p.bad : p.lineStrong);
    label(N[k], k, undefined, s.abused === k ? p.bad : p.text);
  }
  box("api");
  label(N.api, t.nodes.api, t.nodes.apiSub);
  box("reject", p.bad);
  label(N.reject, `${t.nodes.reject} · ${fmt(s.totals.rejected)}`, undefined, p.bad);

  box("redis");
  label(N.redis, t.nodes.redis, t.nodes.redisSub);
  // Queue gauge: depth on a log scale so both 40 and 4,000 read.
  const g = N.redis;
  const fill = Math.min(1, Math.log10(1 + s.queue) / 4);
  c.fillStyle = p.line;
  c.fillRect(g.x + 12, g.y + g.h - 22, g.w - 24, 6);
  c.fillStyle = s.queue > 1000 ? p.bad : p.ice;
  c.fillRect(g.x + 12, g.y + g.h - 22, (g.w - 24) * fill, 6);
  c.fillStyle = p.text;
  c.font = `500 11px ${p.mono}`;
  c.textAlign = "right";
  c.fillText(fmt(s.queue), g.x + g.w - 12, g.y + 20);
  c.textAlign = "left";

  const w = s.worker;
  const wTone = !w.alive || w.retry ? p.bad : undefined;
  box("worker", wTone ?? p.lineStrong);
  label(
    N.worker,
    t.nodes.worker,
    !w.alive
      ? t.worker.stopped
      : w.retry
        ? `${t.worker.backoff} ${Math.ceil(w.backoffMs)}ms`
        : `buf ${w.buffer}/100`,
    wTone,
  );
  if (w.retry) {
    c.fillStyle = p.bad;
    c.fillText(`retry ${w.retry.attempt}/${sim.REAL.maxRetries}`, N.worker.x + 12, N.worker.y + 62);
  }

  box("ch", s.chDown ? p.bad : p.lineStrong);
  label(
    N.ch,
    t.nodes.ch,
    s.chDown ? "unreachable" : `${fmt(s.totals.rows)} rows`,
    s.chDown ? p.bad : undefined,
  );
  box("dlq", s.totals.dlq ? p.bad : p.lineStrong);
  label(N.dlq, `${t.nodes.dlq} · ${fmt(s.totals.dlq)}`, undefined, s.totals.dlq ? p.bad : p.muted);
  box("pubsub");
  label(N.pubsub, t.nodes.pubsub);
  box("ws", s.ws.connected ? p.lineStrong : p.bad);
  label(
    N.ws,
    t.nodes.ws,
    s.ws.connected ? "connected" : "reconnecting…",
    s.ws.connected ? undefined : p.bad,
  );

  // Dashboard: status + throughput sparkline
  const d = N.dash;
  box("dash");
  const status = !s.ws.connected
    ? t.dashboard.reconnecting
    : s.dash.paused
      ? `${t.dashboard.paused} · ${fmt(s.dash.pending)} ${t.dashboard.pending}`
      : `● ${t.dashboard.live} · ${fmt(sim.throughput(s))}/s`;
  label(d, t.nodes.dash, status, s.ws.connected ? undefined : p.bad);
  const series = s.dash.buckets.slice(0, -1);
  const max = Math.max(50, ...series);
  c.strokeStyle = p.ok;
  c.beginPath();
  series.forEach((v, i) => {
    const x = d.x + 12 + (i / (series.length - 1)) * (d.w - 24);
    const y = d.y + d.h - 12 - (v / max) * (d.h - 64);
    if (i) c.lineTo(x, y);
    else c.moveTo(x, y);
  });
  c.stroke();

  // Packets
  for (const pk of s.packets) {
    const [a, b] = EDGE_NODES[pk.edge];
    const [x1, y1] = exit(N[a], N[b]);
    const [x2, y2] = exit(N[b], N[a]);
    const k = Math.min(1, (s.t - pk.t0) / pk.dur);
    const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
    const color = pk.kind === "ok" ? p.ok : pk.kind === "bad" ? p.bad : p.ice;
    const r = pk.kind === "batch" ? 3 + Math.min(4, pk.logs / 40) : 2.4 + Math.min(2, pk.logs / 60);
    c.globalAlpha = pk.edge === "api-reject" ? 1 - k * 0.7 : 1;
    c.fillStyle = color;
    c.shadowColor = color;
    c.shadowBlur = 8;
    c.beginPath();
    c.arc(x1 + (x2 - x1) * e, y1 + (y2 - y1) * e, r, 0, Math.PI * 2);
    c.fill();
  }
  c.globalAlpha = 1;
  c.shadowBlur = 0;

  // Scan Mode: each node explains its role.
  if (scan) {
    c.font = `400 10px ${p.mono}`;
    c.fillStyle = p.ice;
    for (const [id, role] of Object.entries(t.roles)) {
      const b = N[id];
      const lines = role.match(/.{1,30}(\s|$)/g) ?? [role];
      lines.slice(0, 2).forEach((ln, i) => c.fillText(ln.trim(), b.x, b.y + b.h + 12 + i * 12));
    }
  }
}

export default function LogStreamSim() {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [token] = useState(() => ({}));
  const engine = useCallback(() => {
    let e = engines.get(token);
    if (!e) engines.set(token, (e = sim.create(120)));
    return e;
  }, [token]);
  const [v, setView] = useState(() => snapshot(sim.create(120)));
  const [running, setRunning] = useState(() => !prefersReducedMotion());
  const runningRef = useRef(running);
  useEffect(() => {
    runningRef.current = running;
  }, [running]);
  // Re-render on Scan Mode so the canvas redraws its callouts even while paused.
  useScan();

  useEffect(() => {
    const el = wrap.current!;
    const cv = canvas.current!;
    const c = cv.getContext("2d")!;
    let raf = 0;
    let last = 0;
    let visible = false;
    let palette = readPalette();
    let L = WIDE;
    let readoutT = 0;

    const size = () => {
      const w = el.clientWidth;
      L = w < 560 ? COMPACT : WIDE;
      const dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = Math.round(w * dpr);
      cv.height = Math.round((w * L.H) / L.W) * dpr;
      cv.style.height = `${Math.round((w * L.H) / L.W)}px`;
      c.setTransform((w * dpr) / L.W, 0, 0, (w * dpr) / L.W, 0, 0);
      draw(c, L, engine(), palette, document.documentElement.hasAttribute("data-scan"));
    };
    const frame = (now: number) => {
      raf = 0;
      if (!visible || document.hidden) return;
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      if (runningRef.current) sim.step(engine(), dt);
      draw(c, L, engine(), palette, document.documentElement.hasAttribute("data-scan"));
      if (now - readoutT > 250) {
        readoutT = now;
        setView(snapshot(engine()));
      }
      raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!raf && visible && !document.hidden) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      kick();
    });
    io.observe(el);
    const ro = new ResizeObserver(size);
    ro.observe(el);
    const theme = new MutationObserver(() => (palette = readPalette()));
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    document.addEventListener("visibilitychange", kick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      theme.disconnect();
      document.removeEventListener("visibilitychange", kick);
    };
  }, [engine]);

  const act = (fn: (s: sim.State) => void) => {
    fn(engine());
    setView(snapshot(engine()));
  };

  return (
    <div ref={wrap} className="sim" data-scan="logstream-sim">
      <p className="sr-only">{t.summary}</p>
      <canvas ref={canvas} role="img" aria-label={t.summary} className="block w-full" />

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <SimButton pressed={running} onClick={() => setRunning((r) => !r)}>
          {running ? t.controls.pause : t.controls.play}
        </SimButton>
        <SimButton
          tone="warn"
          pressed={!v.alive}
          onClick={() =>
            act((e) => {
              sim.setWorker(e, !e.worker.alive);
              if (!e.worker.alive) unlock("stress-test");
            })
          }
        >
          {t.controls.worker}
        </SimButton>
        <SimButton
          tone="warn"
          pressed={v.chDown}
          onClick={() => act((e) => sim.setClickhouse(e, !e.chDown))}
        >
          {t.controls.clickhouse}
        </SimButton>
        <SimButton
          tone="warn"
          pressed={v.abused === "svc-c"}
          onClick={() => act((e) => sim.setAbuse(e, e.abused ? null : "svc-c"))}
        >
          {t.controls.abuse}
        </SimButton>
        <SimButton tone="warn" pressed={!v.connected} onClick={() => act((e) => sim.dropSocket(e))}>
          {t.controls.socket}
        </SimButton>
        <SimButton pressed={v.paused} onClick={() => act((e) => sim.setPaused(e, !e.dash.paused))}>
          {t.controls.stream}
        </SimButton>
      </div>

      <label className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1">
        <span className="type-label text-text-muted">
          {t.rate.label} · <span className="text-text tabular-nums">{v.rate}</span> {t.rate.unit}
        </span>
        <input
          type="range"
          min={30}
          max={300}
          step={10}
          value={v.rate}
          onChange={(ev) => act((e) => sim.setRate(e, Number(ev.target.value)))}
          className="hud-range min-h-11 min-w-40 flex-1 cursor-pointer"
        />
      </label>
      <p className="text-text-muted mt-1 text-xs">{t.rate.note}</p>

      <dl className="border-line mt-4 grid grid-cols-3 gap-x-4 gap-y-3 border-t pt-4 sm:grid-cols-6">
        <Readout
          label={t.readouts.queue}
          value={fmt(v.queue)}
          tone={v.queue > 1000 ? "warn" : undefined}
        />
        <Readout
          label={t.readouts.worker}
          value={
            !v.alive ? t.worker.stopped : v.retry ? `${Math.ceil(v.backoffMs)}ms` : t.worker.polling
          }
          tone={!v.alive || v.retry ? "warn" : "ok"}
        />
        <Readout label={t.readouts.rows} value={fmt(v.rows)} />
        <Readout label={t.readouts.dlq} value={fmt(v.dlq)} tone={v.dlq ? "warn" : undefined} />
        <Readout
          label={t.readouts.rejected}
          value={fmt(v.rejected)}
          tone={v.rejected ? "warn" : undefined}
        />
        <Readout
          label={t.readouts.dashboard}
          value={!v.connected ? t.dashboard.reconnecting : `${fmt(v.throughput)}/s`}
          tone={!v.connected ? "warn" : "ok"}
        />
      </dl>

      <ol
        className="type-label mt-4 min-h-[3.6em] space-y-0.5"
        aria-live="polite"
        aria-label="Events"
      >
        {v.events.map((e) => (
          <li
            key={e.t + e.text}
            className={
              e.kind === "warn"
                ? "text-accent-2"
                : e.kind === "ok"
                  ? "text-accent"
                  : "text-text-muted"
            }
          >
            <span className="text-text-muted tabular-nums">{e.t.toFixed(1).padStart(5, "0")}s</span>{" "}
            {e.text}
          </li>
        ))}
      </ol>
      <p className="type-label text-text-muted mt-3 opacity-80">{t.honesty}</p>
    </div>
  );
}
