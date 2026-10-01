// Landmarks — inspired by ancient geometric structures in quiet open worlds: a ring of ruined pillars with
// floating holographic panels (Missions), a drifting library of monolith slabs (Archive / Training), and a
// night sky whose brightest stars form the GraphSTL example graph with its Dijkstra path lit (Ranked).
"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import {
  AdditiveBlending,
  BufferGeometry,
  Color,
  DataTexture,
  DoubleSide,
  EdgesGeometry,
  Float32BufferAttribute,
  Group,
  LineBasicMaterial,
  MeshToonMaterial,
  NearestFilter,
  RedFormat,
  ShaderMaterial,
  Vector3,
} from "three";
import { graphstlDemo } from "@/content/missions";
import { dijkstra } from "@/lib/graph/dijkstra";
import { features, islandHeight } from "@/lib/world/layout";
import { holoFragment, holoVertex, starFragment, starVertex } from "@/shaders/world";
import { accents, world } from "./state";

function useToon() {
  return useMemo(() => {
    const ramp = new DataTexture(new Uint8Array([90, 170, 255]), 3, 1, RedFormat);
    ramp.minFilter = ramp.magFilter = NearestFilter;
    ramp.needsUpdate = true;
    return new MeshToonMaterial({ gradientMap: ramp });
  }, []);
}

// ── Ruins ──────────────────────────────────────────────────────────────────────────────────────
const PILLARS = [4.2, 5.1, 2.1, 4.6, 5.3, 3.2, 4.8, 1.4]; // heights: some whole, some broken

export function Ruins() {
  const stone = useToon();
  const [cx, , cz] = features.ruins;
  const r = features.ruinsR;
  const y0 = islandHeight(cx, cz);
  const panels = useRef<Group>(null);
  const holo = useMemo(
    () =>
      [accents.ice, accents.mint, accents.violet, accents.ice].map(
        (c) =>
          new ShaderMaterial({
            vertexShader: holoVertex,
            fragmentShader: holoFragment,
            transparent: true,
            depthWrite: false,
            blending: AdditiveBlending,
            side: DoubleSide,
            uniforms: { uColor: { value: c }, uTime: { value: 0 }, uAlpha: { value: 0.7 } },
          }),
      ),
    [],
  );
  useFrame(() => {
    stone.color.copy(world.colors.rock).lerp(world.colors.hemiSky, 0.3);
    for (const m of holo) {
      m.uniforms.uTime.value = world.time;
      m.uniforms.uAlpha.value = 0.55 + 0.35 * (1 - world.day);
    }
    const g = panels.current;
    if (g) {
      g.rotation.y = world.time * 0.05;
      g.children.forEach(
        (p, i) => (p.position.y = 3.8 + i * 0.7 + Math.sin(world.time * 0.7 + i) * 0.2),
      );
    }
  });

  return (
    <group position={[cx, y0, cz]}>
      <mesh material={stone} position-y={0.12}>
        <cylinderGeometry args={[r + 1.2, r + 1.5, 0.3, 32]} />
      </mesh>
      {PILLARS.map((h, i) => {
        const a = (i / PILLARS.length) * Math.PI * 2;
        return (
          <group key={i} position={[Math.cos(a) * r, 0, Math.sin(a) * r]} rotation-y={-a}>
            <mesh material={stone} position-y={h / 2 + 0.3}>
              <cylinderGeometry args={[0.45, 0.52, h, 6]} />
            </mesh>
            <mesh material={stone} position-y={0.45}>
              <boxGeometry args={[1.3, 0.3, 1.3]} />
            </mesh>
          </group>
        );
      })}
      {/* Lintels resting on the intact pairs */}
      {[0, 3].map((i) => {
        const a = ((i + 0.5) / PILLARS.length) * Math.PI * 2;
        const h = Math.min(PILLARS[i], PILLARS[i + 1]);
        return (
          <mesh
            key={i}
            material={stone}
            position={[Math.cos(a) * r * 0.93, h + 0.45, Math.sin(a) * r * 0.93]}
            rotation-y={-a + Math.PI / 2}
          >
            <boxGeometry args={[6.4, 0.5, 0.9]} />
          </mesh>
        );
      })}
      <group ref={panels}>
        {holo.map((m, i) => {
          const a = (i / holo.length) * Math.PI * 2;
          return (
            <mesh
              key={i}
              material={m}
              position={[Math.cos(a) * 3, 4, Math.sin(a) * 3]}
              rotation-y={-a + Math.PI / 2}
            >
              <planeGeometry args={[2.6, 1.6]} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

// ── Monolith library ───────────────────────────────────────────────────────────────────────────
const SLABS = [
  [0, 0, 0, 7.5, 0.2],
  [-5, 3, -6, 9, -0.3],
  [5, -2, 6, 6, 0.5],
  [-9, -4, 4, 7, 0.1],
  [8, 4, -5, 8, -0.4],
  [-2, 7, 10, 5.5, 0.9],
  [11, -5, 1, 6.5, -0.7],
] as const;

export function Monoliths() {
  const stone = useToon();
  const edge = useMemo(
    () =>
      new LineBasicMaterial({
        color: accents.ice,
        transparent: true,
        opacity: 0.5,
        blending: AdditiveBlending,
      }),
    [],
  );
  const slabs = useRef<Group[]>([]);
  const edges = useMemo(() => SLABS.map(([, , , h]) => new EdgesGeometry(slabBox(h))), []);
  useEffect(() => () => edges.forEach((e) => e.dispose()), [edges]);
  useFrame(() => {
    stone.color.copy(world.colors.rock).multiplyScalar(0.7);
    edge.opacity = 0.25 + 0.45 * (1 - world.day);
    slabs.current.forEach((s, i) => {
      if (!s) return;
      s.position.y = SLABS[i][1] + Math.sin(world.time * 0.35 + i * 1.3) * 0.6;
      s.rotation.y = SLABS[i][4] + world.time * 0.02 * (i % 2 ? 1 : -1);
    });
  });
  const [mx, my, mz] = features.monoliths;
  return (
    <group position={[mx, my, mz]}>
      {SLABS.map(([x, y, z, h], i) => (
        <group
          key={i}
          ref={(g) => {
            if (g) slabs.current[i] = g;
          }}
          position={[x, y, z]}
        >
          <mesh material={stone} geometry={slabBox(h)} />
          <lineSegments geometry={edges[i]} material={edge} />
        </group>
      ))}
    </group>
  );
}

const boxes = new Map<number, BufferGeometry>();
function slabBox(h: number) {
  if (!boxes.has(h)) {
    const g = new BufferGeometry();
    const w = 1.3;
    const d = 0.35;
    // A slab slightly narrower at the top: 8 corners, 12 triangles.
    const v = [
      [-w, 0, -d],
      [w, 0, -d],
      [w, 0, d],
      [-w, 0, d],
      [-w * 0.85, h, -d * 0.9],
      [w * 0.85, h, -d * 0.9],
      [w * 0.85, h, d * 0.9],
      [-w * 0.85, h, d * 0.9],
    ];
    const f = [
      0, 2, 1, 0, 3, 2, 4, 5, 6, 4, 6, 7, 0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3,
      0, 4, 3, 4, 7,
    ];
    g.setAttribute(
      "position",
      new Float32BufferAttribute(
        f.flatMap((i) => v[i]),
        3,
      ),
    );
    g.computeVertexNormals();
    boxes.set(h, g);
  }
  return boxes.get(h)!;
}

// ── Stars and the constellation graph ──────────────────────────────────────────────────────────
// The GraphSTL example graph, placed in the sky above the ruins where the Ranked camera looks up.
const NODE_POS: Record<string, V2> = {
  A: [-34, 0],
  B: [-14, 16],
  C: [-12, -10],
  D: [6, 4],
  E: [10, -20],
  F: [30, -2],
};
type V2 = [number, number];
const SKY_CENTER = new Vector3(-24, 118, -210);

export function Stars({ count }: { count: number }) {
  const field = useMemo(() => {
    const g = new BufferGeometry();
    const pos = new Float32Array(count * 3);
    const size = new Float32Array(count);
    const phase = new Float32Array(count);
    let s = 3;
    const rand = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    for (let i = 0; i < count; i++) {
      // Upper hemisphere, denser toward the zenith.
      const u = rand();
      const y = 0.05 + Math.pow(u, 0.7) * 0.95;
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(1 - y * y);
      pos.set([Math.cos(a) * r * 800, y * 800, Math.sin(a) * r * 800], i * 3);
      size[i] = 1 + Math.pow(rand(), 6) * 3.5;
      phase[i] = rand();
    }
    g.setAttribute("position", new Float32BufferAttribute(pos, 3));
    g.setAttribute("aSize", new Float32BufferAttribute(size, 1));
    g.setAttribute("aPhase", new Float32BufferAttribute(phase, 1));
    return g;
  }, [count]);
  useEffect(() => () => field.dispose(), [field]);

  const mat = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: starVertex,
        fragmentShader: starFragment,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uPixel: { value: 1 },
          uNight: { value: 0 },
          uColor: { value: new Color("#e2ecff") },
        },
      }),
    [],
  );

  // Constellation: nodes as bright stars; edges faint; the Dijkstra path A → C → D → F in mint.
  const graph = useMemo(() => {
    const { nodes, edges } = graphstlDemo;
    const { path } = dijkstra(nodes, edges, "A", "F");
    const on = new Set(path.slice(1).map((n, i) => `${path[i]}${n}`));
    const p = (id: string) => new Vector3(NODE_POS[id][0], NODE_POS[id][1], 0).add(SKY_CENTER);
    const line = (keep: (k: string) => boolean) => {
      const pts = edges.filter(([a, b]) => keep(`${a}${b}`)).flatMap(([a, b]) => [p(a), p(b)]);
      return new BufferGeometry().setFromPoints(pts);
    };
    const star = new BufferGeometry();
    star.setAttribute(
      "position",
      new Float32BufferAttribute(
        nodes.flatMap((n) => p(n).toArray()),
        3,
      ),
    );
    star.setAttribute(
      "aSize",
      new Float32BufferAttribute(
        nodes.map((n) => (path.includes(n) ? 7 : 5)),
        1,
      ),
    );
    star.setAttribute(
      "aPhase",
      new Float32BufferAttribute(
        nodes.map((_, i) => i * 0.13),
        1,
      ),
    );
    return { path: line((k) => on.has(k)), rest: line((k) => !on.has(k)), star };
  }, []);
  const lines = useMemo(
    () => ({
      path: new LineBasicMaterial({
        color: accents.mint,
        transparent: true,
        blending: AdditiveBlending,
        fog: false,
      }),
      rest: new LineBasicMaterial({
        color: accents.ice,
        transparent: true,
        blending: AdditiveBlending,
        fog: false,
      }),
    }),
    [],
  );

  useFrame((state) => {
    const night = Math.pow(1 - world.day, 1.4);
    mat.uniforms.uTime.value = world.time;
    mat.uniforms.uPixel.value = state.gl.getPixelRatio();
    mat.uniforms.uNight.value = night;
    lines.path.opacity = 0.9 * night;
    lines.rest.opacity = 0.28 * night;
  });

  return (
    <group>
      <points geometry={field} material={mat} frustumCulled={false} />
      <points geometry={graph.star} material={mat} frustumCulled={false} />
      <lineSegments geometry={graph.rest} material={lines.rest} frustumCulled={false} />
      <lineSegments geometry={graph.path} material={lines.path} frustumCulled={false} />
    </group>
  );
}
