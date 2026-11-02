// Director — inspired by a game's cinematic camera rail: flies the camera along a CatmullRom spline keyed to
// the page's real section positions, animates time of day through blue hour (1.6s, ease in-out), and drives
// fog and lights (brief §8.2, §8.3). Writes the shared world state before anything else renders.
"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { CatmullRomCurve3, DirectionalLight, FogExp2, HemisphereLight, Vector3 } from "three";
import { shots } from "@/lib/world/layout";
import { sample } from "@/lib/world/palette";
import { progressAt, valueAt } from "@/lib/world/path";
import { world } from "./state";

const inOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const damp = (a: number, b: number, lambda: number, dt: number) =>
  a + (b - a) * (1 - Math.exp(-lambda * dt));
const TOD_SECONDS = 1.6;
const FOG = 0.0065;

export function Director({ ids }: { ids: string[] }) {
  const { camera, scene } = useThree();
  const sun = useRef<DirectionalLight>(null);
  const hemi = useRef<HemisphereLight>(null);
  const anchors = useRef<number[]>(ids.map((_, i) => i * 1000));
  const pointer = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const tod = useRef({ from: 0, to: 0, start: -10, value: 0 });
  const lastDay = useRef(-1);

  const { pos, look, posP, lookP, nights, fogs } = useMemo(() => {
    const s = ids.map((id) => shots[id]);
    const curve = (pick: (x: (typeof s)[number]) => readonly [number, number, number]) =>
      new CatmullRomCurve3(
        s.map((x) => new Vector3(...pick(x))),
        false,
        "centripetal",
      );
    return {
      pos: curve((x) => x.pos),
      look: curve((x) => x.look),
      posP: curve((x) => x.portrait?.pos ?? x.pos),
      lookP: curve((x) => x.portrait?.look ?? x.look),
      nights: s.map((x) => x.night),
      fogs: s.map((x) => x.fog),
    };
  }, [ids]);

  useEffect(() => {
    scene.fog = new FogExp2(0x000000, FOG);
    const root = document.documentElement;
    const initial = root.dataset.theme === "day" ? 1 : 0;
    tod.current = { from: initial, to: initial, start: -10, value: initial };

    // Anchors: the scroll position where each section's top sits 35% down the viewport.
    const measure = () => {
      const vh = innerHeight;
      let prev = -1;
      anchors.current = ids.map((id, i) => {
        const el = document.getElementById(id);
        const y = i === 0 || !el ? 0 : el.getBoundingClientRect().top + scrollY - vh * 0.35;
        prev = Math.max(y, prev + 1);
        return prev;
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);

    const mo = new MutationObserver(() => {
      const to = root.dataset.theme === "day" ? 1 : 0;
      if (to === tod.current.to) return;
      tod.current = {
        from: tod.current.value,
        to,
        start: performance.now() / 1000,
        value: tod.current.value,
      };
    });
    mo.observe(root, { attributes: true, attributeFilter: ["data-theme"] });

    // Scan Mode state arrives as a window event from the motion layer.
    const onScan = (e: Event) => Object.assign(world.scan, (e as CustomEvent).detail);
    addEventListener("waypoint:scan", onScan);

    const fine = matchMedia("(pointer: fine)").matches;
    const onMove = (e: PointerEvent) => {
      pointer.current.tx = (e.clientX / innerWidth) * 2 - 1;
      pointer.current.ty = (e.clientY / innerHeight) * 2 - 1;
    };
    if (fine) addEventListener("pointermove", onMove, { passive: true });
    return () => {
      ro.disconnect();
      mo.disconnect();
      removeEventListener("pointermove", onMove);
      removeEventListener("waypoint:scan", onScan);
    };
  }, [ids, scene]);

  const at = useMemo(() => new Vector3(), []);
  const tmp = useMemo(() => new Vector3(), []);
  const right = useMemo(() => new Vector3(), []);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    world.time = t;
    const n = ids.length;

    // ── Camera along the spline ──────────────────────────────────────────────────────────────
    const target = world.override ?? progressAt(scrollY, anchors.current);
    world.u = world.override !== null ? target : damp(world.u, target, 3.2, Math.min(dt, 0.1));
    const k = n > 1 ? world.u / (n - 1) : 0;
    pos.getPoint(k, camera.position);
    look.getPoint(k, at);
    // Portrait screens blend toward their own framing (full blend at aspect ≤ 0.6).
    const aspect = state.size.width / Math.max(1, state.size.height);
    const portrait = Math.min(1, Math.max(0, (1.2 - aspect) / 0.6));
    if (portrait > 0) {
      camera.position.lerp(posP.getPoint(k, tmp), portrait);
      at.lerp(lookP.getPoint(k, tmp), portrait);
    }
    const p = pointer.current;
    p.x = damp(p.x, p.tx, 2, dt);
    p.y = damp(p.y, p.ty, 2, dt);
    right.subVectors(at, camera.position).cross(camera.up).normalize();
    camera.position.addScaledVector(right, p.x * 0.6);
    camera.position.y += -p.y * 0.35 + Math.sin(t * 0.25) * 0.12;

    camera.lookAt(at);

    // ── Time of day: theme (animated through blue hour) × the section's night bias ───────────
    const c = tod.current;
    const s = Math.min(1, (performance.now() / 1000 - c.start) / TOD_SECONDS);
    c.value = c.from + (c.to - c.from) * inOut(s);
    const day = c.value * (1 - valueAt(world.u, nights));
    world.day = day;
    if (Math.abs(day - lastDay.current) > 0.002) {
      lastDay.current = day;
      const pal = sample(day);
      for (const key of Object.keys(pal) as (keyof typeof pal)[]) world.colors[key].set(pal[key]);
      world.sunDir.set(-0.6, 0.22 + 0.3 * day, -0.75).normalize();
    }

    const fog = scene.fog as FogExp2;
    fog.color.copy(world.colors.fog);
    fog.density = FOG * valueAt(world.u, fogs);
    if (sun.current) {
      sun.current.position.copy(world.sunDir).multiplyScalar(100);
      sun.current.color.copy(world.colors.light);
      sun.current.intensity = 0.55 + 1.9 * day;
    }
    if (hemi.current) {
      hemi.current.color.copy(world.colors.hemiSky);
      hemi.current.groundColor.copy(world.colors.hemiGround);
      hemi.current.intensity = 0.8 + 0.7 * day;
    }
  });

  return (
    <>
      <hemisphereLight ref={hemi} />
      <directionalLight ref={sun} />
    </>
  );
}
