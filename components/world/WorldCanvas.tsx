// WorldCanvas — the one persistent WebGL canvas fixed behind the DOM (brief §8.2). Assembles the scene for
// the active quality tier, watches the frame rate (Auto only), and reports render stats. Loaded lazily by
// WorldMount, never part of the initial bundle.
"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import { FpsWatch, TIERS, type LiveTier } from "@/lib/world/quality";
import { Crystal } from "./Crystal";
import { Director } from "./Director";
import { Grass } from "./Grass";
import { Island } from "./Island";
import { Monoliths, Ruins, Stars } from "./Landmarks";
import { PostFX } from "./PostFX";
import { Beam, Clouds, Sky } from "./Sky";
import { world } from "./state";

export type WorldStats = {
  fps: number;
  calls: number;
  triangles: number;
  tier: LiveTier;
  dpr: number;
};
export const stats: WorldStats = { fps: 0, calls: 0, triangles: 0, tier: "high", dpr: 1 };

type Props = {
  ids: string[];
  tier: LiveTier;
  /** Auto mode: the watchdog may step the tier down. */
  auto: boolean;
  onReady: () => void;
  onSlow: () => void;
  onLost: () => void;
};

export default function WorldCanvas({ ids, tier, auto, onReady, onSlow, onLost }: Props) {
  const s = TIERS[tier];
  world.tier = tier;
  return (
    <Canvas
      className="world-canvas"
      aria-hidden="true"
      flat
      dpr={[1, s.dpr]}
      gl={{ antialias: !s.bloom, powerPreference: "high-performance", stencil: false }}
      camera={{ fov: 42, near: 0.5, far: 2000, position: [38, 9, 3] }}
      style={{ position: "fixed", inset: 0, zIndex: -2, pointerEvents: "none" }}
    >
      <Director ids={ids} />
      <Sky />
      <Beam />
      <Clouds animated={s.animatedClouds} />
      <Stars count={s.stars} />
      <Island />
      <Grass count={s.grass} />
      <Crystal physical={s.transmission} />
      <Ruins />
      <Monoliths />
      {s.bloom && <PostFX godRays={s.godRays} multisampling={0} />}
      <Capture composer={s.bloom} />
      <Monitor
        ids={ids}
        tier={tier}
        auto={auto}
        onReady={onReady}
        onSlow={onSlow}
        onLost={onLost}
      />
    </Canvas>
  );
}

/**
 * Photo Mode capture: on request, grabs the next composed frame as a PNG. Mounted only for that one frame,
 * because a positive-priority useFrame takes over rendering; without post-processing it renders itself.
 */
function Capture({ composer }: { composer: boolean }) {
  const [pending, setPending] = useState(false);
  useEffect(() => {
    const on = () => setPending(true);
    addEventListener("waypoint:photo-capture", on);
    return () => removeEventListener("waypoint:photo-capture", on);
  }, []);
  return pending ? <Grab composer={composer} done={() => setPending(false)} /> : null;
}

function Grab({ composer, done }: { composer: boolean; done: () => void }) {
  const fired = useRef(false);
  useFrame(({ gl, scene, camera }) => {
    if (fired.current) return;
    fired.current = true;
    if (!composer) gl.render(scene, camera);
    const url = gl.domElement.toDataURL("image/png");
    dispatchEvent(new CustomEvent("waypoint:photo-captured", { detail: url }));
    done();
  }, 2);
  return null;
}

function Monitor({ ids, tier, auto, onReady, onSlow, onLost }: Props) {
  const gl = useThree((st) => st.gl);
  const scene = useThree((st) => st.scene);
  const camera = useThree((st) => st.camera);
  // Compile every material up front (not on first sight while scrolling), so later waypoints never
  // hitch, and the watchdog only judges steady-state frames.
  const compiled = useRef(false);
  useEffect(() => {
    let live = true;
    gl.compileAsync(scene, camera)
      .catch(() => {})
      .finally(() => {
        if (!live) return;
        compiled.current = true;
        watch.current.reset();
      });
    return () => {
      live = false;
    };
  }, [gl, scene, camera, tier]);
  const frames = useRef(0);
  const watch = useRef(new FpsWatch());
  const sample = useRef({ n: 0, t: 0 });

  useEffect(() => {
    // Post-processing renders several passes per frame; count them all.
    gl.info.autoReset = false;
    const el = gl.domElement;
    const lost = (e: Event) => {
      e.preventDefault();
      onLost();
    };
    el.addEventListener("webglcontextlost", lost);
    watch.current.reset();
    // Automation hook for the poster and FPS scripts (and Scan Mode's perf HUD in Phase 5).
    const w = window as unknown as { __waypoint?: Record<string, unknown> };
    w.__waypoint = {
      ...w.__waypoint,
      world: {
        stats: () => ({ ...stats }),
        frame: (id: string | null) => {
          const i = id === null ? -1 : ids.indexOf(id);
          world.override = i < 0 ? null : i;
          if (i >= 0) world.u = i;
        },
      },
    };
    return () => el.removeEventListener("webglcontextlost", lost);
  }, [gl, ids, onLost, tier]);

  useFrame((_, dt) => {
    stats.calls = gl.info.render.calls;
    stats.triangles = gl.info.render.triangles;
    gl.info.reset();
    stats.tier = tier;
    stats.dpr = gl.getPixelRatio();
    const smp = sample.current;
    smp.n++;
    smp.t += dt;
    if (smp.t >= 0.5) {
      stats.fps = Math.round(smp.n / smp.t);
      smp.n = 0;
      smp.t = 0;
    }
    if (!compiled.current) return;
    if (++frames.current === 3) onReady();
    // Hidden tabs pause rAF; a huge dt after returning is not a slow frame.
    if (auto && dt < 0.5 && watch.current.tick(dt)) onSlow();
  });
  return null;
}
