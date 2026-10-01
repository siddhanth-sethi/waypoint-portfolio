// Island — inspired by floating sky-islands in painterly open worlds: noise-displaced meadow top, a jagged
// rock underside, drifting rock chunks, the crystal's plinth, six sigil stones (one per discipline), a
// stepping-stone path along the edge and a harbour beacon (brief §8.2). Cel-shaded; all procedural.
"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import {
  AdditiveBlending,
  BufferGeometry,
  Color,
  DataTexture,
  Float32BufferAttribute,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  MeshToonMaterial,
  NearestFilter,
  Object3D,
  RedFormat,
} from "three";
import { features, fbm, islandHeight, ISLAND_R } from "@/lib/world/layout";
import { accents, world } from "./state";

/** Three-step toon ramp shared by every cel-shaded surface. */
function useToonRamp() {
  return useMemo(() => {
    const t = new DataTexture(new Uint8Array([90, 170, 255]), 3, 1, RedFormat);
    t.minFilter = t.magFilter = NearestFilter;
    t.needsUpdate = true;
    return t;
  }, []);
}

function topGeometry() {
  const R = 64;
  const S = 180;
  const pos: number[] = [0, islandHeight(0, 0), 0];
  const col: number[] = [1, 1, 1];
  const idx: number[] = [];
  for (let i = 1; i <= R; i++) {
    const r = (i / R) * ISLAND_R;
    for (let j = 0; j < S; j++) {
      const a = (j / S) * Math.PI * 2;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      pos.push(x, islandHeight(x, z), z);
      const v = 0.86 + fbm(x * 0.18, z * 0.18, 2) * 0.28;
      col.push(v, v, v);
    }
  }
  for (let j = 0; j < S; j++) idx.push(0, 1 + ((j + 1) % S), 1 + j);
  for (let i = 1; i < R; i++) {
    const a0 = 1 + (i - 1) * S;
    const b0 = 1 + i * S;
    for (let j = 0; j < S; j++) {
      const j1 = (j + 1) % S;
      idx.push(a0 + j, a0 + j1, b0 + j, b0 + j, a0 + j1, b0 + j1);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function undersideGeometry(radius: number, depth: number, seed: number, rings = 14, segs = 72) {
  const pos: number[] = [];
  const idx: number[] = [];
  for (let k = 0; k <= rings; k++) {
    const t = k / rings;
    for (let j = 0; j < segs; j++) {
      const a = (j / segs) * Math.PI * 2;
      const jag = 1 + (fbm(Math.cos(a) * 2 + seed, Math.sin(a) * 2 + t * 3, 3) - 0.5) * 0.45 * t;
      const r = k === rings ? 0 : radius * Math.pow(1 - t, 0.85) * jag * (k === 0 ? 1.01 : 1);
      const y = -t * depth + (k === 0 ? 0.1 : (fbm(a * 3 + seed, t * 5, 2) - 0.5) * 2.5);
      pos.push(Math.cos(a) * r, y, Math.sin(a) * r);
    }
  }
  for (let k = 0; k < rings; k++)
    for (let j = 0; j < segs; j++) {
      const a = k * segs + j;
      const b = k * segs + ((j + 1) % segs);
      idx.push(a, b, a + segs, a + segs, b, b + segs);
    }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  const flat = g.toNonIndexed();
  flat.computeVertexNormals();
  return flat;
}

const CHUNKS = [
  [48, -6, -20, 3.2],
  [-44, -10, 30, 2.4],
  [30, -14, 52, 2],
  [-20, -4, -50, 2.8],
  [60, 4, 24, 1.4],
  [-58, 2, -12, 1.7],
] as const;

const STONES = ["direction", "structure", "form", "record", "transmission", "play"] as const;
const STONE_TINT = [
  accents.mint,
  accents.ice,
  accents.violet,
  accents.ice,
  accents.mint,
  accents.violet,
];

export function Island() {
  const ramp = useToonRamp();
  const top = useMemo(() => topGeometry(), []);
  const under = useMemo(() => undersideGeometry(ISLAND_R, 34, 1.7), []);
  const chunkGeo = useMemo(() => undersideGeometry(1, 2.2, 5.3, 6, 10), []);
  const ground = useMemo(
    () => new MeshToonMaterial({ gradientMap: ramp, vertexColors: true }),
    [ramp],
  );
  const rock = useMemo(() => new MeshToonMaterial({ gradientMap: ramp }), [ramp]);
  const stone = useMemo(() => new MeshToonMaterial({ gradientMap: ramp }), [ramp]);
  const chunks = useRef<Mesh[]>([]);

  useFrame(() => {
    ground.color.copy(world.colors.terrain);
    rock.color.copy(world.colors.rock);
    stone.color.copy(world.colors.rock).lerp(world.colors.hemiSky, 0.25);
    chunks.current.forEach((m, i) => {
      if (!m) return;
      m.position.y = CHUNKS[i][1] + Math.sin(world.time * 0.3 + i * 1.7) * 0.8;
      m.rotation.y = world.time * 0.03 * (i % 2 ? 1 : -1);
    });
  });

  return (
    <group>
      <mesh geometry={top} material={ground} />
      <mesh geometry={under} material={rock} position-y={islandHeight(ISLAND_R, 0) - 0.2} />
      {CHUNKS.map(([x, y, z, s], i) => (
        <mesh
          key={i}
          ref={(m) => {
            if (m) chunks.current[i] = m;
          }}
          geometry={chunkGeo}
          material={rock}
          position={[x, y, z]}
          scale={[s, s * 1.4, s]}
        />
      ))}
      <Plinth stone={stone} />
      <SigilStones stone={stone} />
      <Path stone={stone} />
      <Beacon stone={stone} />
    </group>
  );
}

function Plinth({ stone }: { stone: MeshToonMaterial }) {
  const [x, , z] = features.plinth;
  const y = islandHeight(x, z);
  const ring = useMemo(
    () =>
      new MeshBasicMaterial({
        color: accents.ice,
        transparent: true,
        blending: AdditiveBlending,
        toneMapped: false,
      }),
    [],
  );
  useFrame(() => {
    ring.opacity = 0.35 + 0.25 * Math.sin(world.time * 1.2) ** 2;
  });
  return (
    <group position={[x, y, z]}>
      <mesh material={stone} position-y={0.4}>
        <cylinderGeometry args={[3.2, 3.6, 0.8, 8]} />
      </mesh>
      <mesh material={stone} position-y={1.1}>
        <cylinderGeometry args={[2.3, 2.6, 0.6, 8]} />
      </mesh>
      <mesh material={ring} position-y={1.42} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[1.75, 1.85, 64]} />
      </mesh>
    </group>
  );
}

function SigilStones({ stone }: { stone: MeshToonMaterial }) {
  const glyphs = useMemo(
    () => STONE_TINT.map((c) => new MeshBasicMaterial({ color: c.clone(), toneMapped: false })),
    [],
  );
  const glow = useRef(STONES.map(() => 0));
  useEffect(() => {
    const on = (e: Event) => (world.attune = (e as CustomEvent<string | null>).detail);
    addEventListener("waypoint:attune", on);
    return () => removeEventListener("waypoint:attune", on);
  }, []);
  useFrame((_, dt) => {
    glyphs.forEach((m, i) => {
      const on = world.attune === STONES[i] ? 1 : 0;
      glow.current[i] += (on - glow.current[i]) * Math.min(1, dt * 6);
      const pulse = 0.55 + 0.15 * Math.sin(world.time * 1.4 + i);
      m.color.copy(STONE_TINT[i]).multiplyScalar(pulse + glow.current[i] * 2.2);
    });
  });
  const [cx, , cz] = features.meadow;
  return (
    <group>
      {STONES.map((id, i) => {
        const a = (i / STONES.length) * Math.PI * 2 + 0.3;
        const x = cx + Math.cos(a) * 5.2;
        const z = cz + Math.sin(a) * 5.2;
        const y = islandHeight(x, z);
        const face = Math.atan2(cx - x, cz - z);
        return (
          <group key={id} position={[x, y, z]} rotation-y={face}>
            <mesh material={stone} position-y={1.05} rotation-z={(i % 3) * 0.04 - 0.04}>
              <cylinderGeometry args={[0.32, 0.55, 2.1, 5]} />
            </mesh>
            <mesh material={glyphs[i]} position={[0, 1.35, 0.4]} rotation-z={Math.PI / 4}>
              <planeGeometry args={[0.28, 0.28]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function Path({ stone }: { stone: MeshToonMaterial }) {
  const ref = useRef<InstancedMesh>(null);
  const count = 34;
  useLayoutEffect(() => {
    const o = new Object3D();
    const [bx, , bz] = features.beacon;
    for (let i = 0; i < count; i++) {
      // An arc from the meadow round the island's southern edge to the beacon.
      const t = i / (count - 1);
      const a = 2.1 - t * 1.55;
      const r = 22 + t * 9;
      let x = Math.cos(a) * r;
      let z = Math.sin(a) * r;
      if (t > 0.85) {
        const k = (t - 0.85) / 0.15;
        x += (bx - 3 - x) * k;
        z += (bz + 2 - z) * k;
      }
      o.position.set(x, islandHeight(x, z) + 0.06, z);
      o.rotation.set(0, i * 1.3, 0);
      const s = 0.8 + ((i * 37) % 10) / 25;
      o.scale.set(s, 1, s * 0.8);
      o.updateMatrix();
      ref.current!.setMatrixAt(i, o.matrix);
    }
    ref.current!.instanceMatrix.needsUpdate = true;
  }, []);
  return (
    <instancedMesh ref={ref} args={[undefined, stone, count]}>
      <cylinderGeometry args={[0.55, 0.62, 0.16, 6]} />
    </instancedMesh>
  );
}

function Beacon({ stone }: { stone: MeshToonMaterial }) {
  const [x, , z] = features.beacon;
  const y = islandHeight(x, z);
  const lamp = useMemo(() => new MeshBasicMaterial({ color: new Color(), toneMapped: false }), []);
  const halo = useMemo(
    () =>
      new MeshBasicMaterial({
        color: accents.ice,
        transparent: true,
        blending: AdditiveBlending,
        depthWrite: false,
      }),
    [],
  );
  useFrame(() => {
    const night = 1 - world.day;
    lamp.color
      .copy(accents.ice)
      .lerp(accents.mint, 0.3)
      .multiplyScalar(1.2 + night * 1.6);
    halo.opacity = 0.05 + night * 0.12;
  });
  return (
    <group position={[x, y, z]}>
      <mesh material={stone} position-y={2.6}>
        <cylinderGeometry args={[0.7, 1.2, 5.2, 6]} />
      </mesh>
      <mesh material={stone} position-y={5.35}>
        <cylinderGeometry args={[1.05, 1.05, 0.3, 6]} />
      </mesh>
      <mesh material={lamp} position-y={6}>
        <octahedronGeometry args={[0.55, 0]} />
      </mesh>
      <mesh material={halo} position-y={6}>
        <sphereGeometry args={[1, 16, 12]} />
      </mesh>
    </group>
  );
}
