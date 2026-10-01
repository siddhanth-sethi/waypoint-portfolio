// Crystal — inspired by IGLOO's object assembling from fragments: the hero crystal is 60 refractive shards
// in a single draw call. Each flies in from a scattered position, rotation and scale (1.4s, expo-out, 8ms
// stagger), then idles with a slow float. Clicking it shatters and re-forms it (brief §7.4C). Ultra/High
// use physical transmission; lower tiers a fresnel shader with the same shard motion.
"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import {
  BufferGeometry,
  Float32BufferAttribute,
  Group,
  MeshPhysicalMaterial,
  Raycaster,
  ShaderMaterial,
  Sphere,
  Vector2,
  Vector3,
  type Material,
} from "three";
import { unlock } from "@/lib/progress";
import { features, islandHeight } from "@/lib/world/layout";
import {
  crystalEdge,
  crystalFragment,
  crystalVertex,
  shardNormal,
  shardPars,
  shardPosition,
} from "@/shaders/world";
import { accents, world } from "./state";

const ASSEMBLED = 1.45; // seconds until the last shard lands
const SHATTER = 0.5;

function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

/** A bipyramid (10-point girdle) whose 20 faces are split at their centroids into 60 thin prisms. */
export function shardGeometry() {
  const rand = rng(11);
  const top = new Vector3(0, 3.4, 0);
  const bottom = new Vector3(0, -2.6, 0);
  const girdle = Array.from({ length: 10 }, (_, j) => {
    const a = (j / 10) * Math.PI * 2 + (rand() - 0.5) * 0.18;
    const r = 1.35 * (1 + (rand() - 0.5) * 0.18);
    return new Vector3(Math.cos(a) * r, Math.sin(j * 1.7) * 0.12, Math.sin(a) * r);
  });
  const faces: Vector3[][] = [];
  for (let j = 0; j < 10; j++) {
    const a = girdle[j];
    const b = girdle[(j + 1) % 10];
    faces.push([top, b, a], [bottom, a, b]);
  }
  const shards: Vector3[][] = [];
  for (const [p, q, r] of faces) {
    const c = new Vector3().add(p).add(q).add(r).divideScalar(3);
    shards.push([p, q, c], [q, r, c], [r, p, c]);
  }
  shards.sort((s, t) => s[2].y - t[2].y); // assemble from the bottom up

  const pos: number[] = [];
  const center: number[] = [];
  const scatter: number[] = [];
  const axis: number[] = [];
  const delay: number[] = [];
  const bary: number[] = [];
  const e1 = new Vector3();
  const e2 = new Vector3();
  const n = new Vector3();
  shards.forEach((tri, i) => {
    const [a, b, c] = tri;
    n.crossVectors(e1.subVectors(b, a), e2.subVectors(c, a)).normalize();
    const back = tri.map((v) => v.clone().addScaledVector(n, -0.14));
    const mid = new Vector3().add(a).add(b).add(c).divideScalar(3);
    const out = mid
      .clone()
      .setY(mid.y * 0.4)
      .normalize();
    const sc = out
      .multiplyScalar(5 + rand() * 6)
      .add(new Vector3((rand() - 0.5) * 4, 2 + rand() * 5, (rand() - 0.5) * 4));
    const ax = new Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize();
    const push = (v: Vector3, bc: [number, number, number]) => {
      pos.push(v.x, v.y, v.z);
      center.push(mid.x, mid.y, mid.z);
      scatter.push(sc.x, sc.y, sc.z);
      axis.push(ax.x, ax.y, ax.z);
      delay.push(i * 0.008);
      bary.push(...bc);
    };
    // Front face carries barycentrics for the facet lines; back and sides draw no lines.
    push(a, [1, 0, 0]);
    push(b, [0, 1, 0]);
    push(c, [0, 0, 1]);
    push(back[0], [1, 1, 1]);
    push(back[2], [1, 1, 1]);
    push(back[1], [1, 1, 1]);
    for (let k = 0; k < 3; k++) {
      const f0 = tri[k];
      const f1 = tri[(k + 1) % 3];
      const b0 = back[k];
      const b1 = back[(k + 1) % 3];
      push(f0, [1, 1, 1]);
      push(b0, [1, 1, 1]);
      push(f1, [1, 1, 1]);
      push(f1, [1, 1, 1]);
      push(b0, [1, 1, 1]);
      push(b1, [1, 1, 1]);
    }
  });
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("aCenter", new Float32BufferAttribute(center, 3));
  g.setAttribute("aScatter", new Float32BufferAttribute(scatter, 3));
  g.setAttribute("aAxis", new Float32BufferAttribute(axis, 3));
  g.setAttribute("aDelay", new Float32BufferAttribute(delay, 1));
  g.setAttribute("aBary", new Float32BufferAttribute(bary, 3));
  g.computeVertexNormals();
  return { geometry: g, count: shards.length };
}

const INTERACTIVE =
  "a, button, input, label, summary, select, textarea, [role='dialog'], p, h1, h2, h3, li";

export function Crystal({ physical }: { physical: boolean }) {
  const { camera } = useThree();
  const group = useRef<Group>(null);
  const { geometry } = useMemo(() => shardGeometry(), []);
  const uniforms = useMemo(
    () => ({
      uT: { value: 0 },
      uMint: { value: accents.mint },
      uIce: { value: accents.ice },
      uViolet: { value: accents.violet },
      uEdge: { value: accents.edge },
      uGlow: { value: 1.3 },
    }),
    [],
  );

  const material: Material = useMemo(() => {
    if (!physical) {
      return new ShaderMaterial({
        vertexShader: crystalVertex,
        fragmentShader: crystalFragment,
        uniforms,
        transparent: true,
      });
    }
    const m = new MeshPhysicalMaterial({
      color: accents.ice.clone().lerp(accents.mint, 0.25),
      transmission: 1,
      thickness: 1.6,
      roughness: 0.06,
      ior: 1.5,
      attenuationColor: accents.violet,
      attenuationDistance: 4,
      specularIntensity: 1,
    });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, uniforms);
      s.vertexShader = s.vertexShader
        .replace("#include <common>", `#include <common>\n${shardPars}`)
        .replace("#include <beginnormal_vertex>", shardNormal)
        .replace("#include <begin_vertex>", shardPosition);
      s.fragmentShader = s.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>\nuniform vec3 uEdge;\nuniform float uGlow;\nvarying vec3 vBary;\n${crystalEdge}`,
        )
        .replace(
          "#include <dithering_fragment>",
          "gl_FragColor.rgb += uEdge * crystalEdge() * uGlow;\n#include <dithering_fragment>",
        );
    };
    return m;
  }, [physical, uniforms]);
  useEffect(() => () => material.dispose(), [material]);

  // Assembly clock: starts once the hero intro plays (after the boot), rewinds fast on a shatter.
  const anim = useRef<{ start: number | null; shatterAt: number | null }>({
    start: null,
    shatterAt: null,
  });
  const [x, , z] = features.plinth;
  const base = islandHeight(x, z) + features.crystalY;

  useEffect(() => {
    const ray = new Raycaster();
    const ndc = new Vector2();
    const sphere = new Sphere(new Vector3(), 3.4);
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 || (e.target instanceof Element && e.target.closest(INTERACTIVE))) return;
      if (!group.current || anim.current.shatterAt !== null) return;
      ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      group.current.getWorldPosition(sphere.center);
      if (!ray.ray.intersectsSphere(sphere)) return;
      anim.current.shatterAt = world.time;
      unlock("shatterproof");
    };
    addEventListener("pointerdown", onDown);
    return () => removeEventListener("pointerdown", onDown);
  }, [camera]);

  const leader = useRef<HTMLElement | null>(null);
  const screen = useMemo(() => new Vector3(), []);
  useEffect(() => {
    leader.current = document.querySelector<HTMLElement>("[data-origin-leader]");
  }, []);

  useFrame((_, dt) => {
    const a = anim.current;
    const t = world.time;
    if (a.start === null && document.documentElement.dataset.intro !== "pending")
      a.start = t + 0.35;
    let uT = a.start === null ? 0 : Math.max(0, t - a.start);
    if (a.shatterAt !== null) {
      const s = (t - a.shatterAt) / SHATTER;
      if (s < 1) uT = ASSEMBLED * (1 - s) * (1 - s);
      else {
        a.shatterAt = null;
        a.start = t;
        uT = 0;
      }
    }
    uniforms.uT.value = uT;
    uniforms.uGlow.value = 0.9 + 0.9 * (1 - world.day);
    const g = group.current;
    if (g) {
      g.rotation.y += dt * 0.16;
      g.position.y = base + Math.sin(t * 0.6) * 0.22;
      // The hero's leader line starts at the crystal's girdle, wherever the camera puts it.
      const el = leader.current;
      if (el) {
        g.getWorldPosition(screen).project(camera);
        const vis = screen.z < 1 && Math.abs(screen.x) < 1.1 && Math.abs(screen.y) < 1.1;
        el.style.transform = `translate3d(${((screen.x + 1) / 2) * innerWidth}px, ${((1 - screen.y) / 2) * innerHeight}px, 0)`;
        el.style.opacity = vis ? "" : "0";
      }
    }
  });

  return (
    <group ref={group} position={[x, base, z]}>
      <mesh geometry={geometry} material={material} />
    </group>
  );
}
