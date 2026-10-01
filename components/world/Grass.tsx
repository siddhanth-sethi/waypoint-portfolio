// Grass — inspired by wind moving through open-world meadows: one blade geometry instanced 3k–40k times
// (by quality tier), swayed and gusted entirely on the GPU. Kept clear of the plinth, ruins and beacon.
"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import {
  Color,
  DoubleSide,
  Float32BufferAttribute,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  ShaderMaterial,
  UniformsLib,
  UniformsUtils,
} from "three";
import { features, islandHeight, type V3 } from "@/lib/world/layout";
import { grassFragment, grassVertex } from "@/shaders/world";
import { world } from "./state";

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const KEEP_OUT: [V3, number][] = [
  [features.plinth, 4.2],
  [features.ruins, features.ruinsR + 1.5],
  [features.beacon, 2.6],
];

function bladeGeometry(count: number) {
  const g = new InstancedBufferGeometry();
  const w = 0.07;
  // Seven vertices, tapering to a point: y runs 0 → 1 and is scaled per blade.
  const v = [
    -w,
    0,
    0,
    w,
    0,
    0,
    -w * 0.75,
    0.4,
    0,
    w * 0.75,
    0.4,
    0,
    -w * 0.4,
    0.75,
    0,
    w * 0.4,
    0.75,
    0,
    0,
    1,
    0,
  ];
  g.setAttribute("position", new Float32BufferAttribute(v, 3));
  g.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4, 4, 3, 5, 4, 5, 6]);

  const off = new Float32Array(count * 3);
  const yaw = new Float32Array(count);
  const scale = new Float32Array(count);
  const phase = new Float32Array(count);
  const rand = rng(7);
  let n = 0;
  let guard = 0;
  while (n < count && guard++ < count * 6) {
    // Denser toward the meadow, sparser toward the edge.
    const r = Math.sqrt(rand()) * 33;
    const a = rand() * Math.PI * 2;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    if (KEEP_OUT.some(([c, k]) => Math.hypot(x - c[0], z - c[2]) < k)) continue;
    const meadow = Math.hypot(x - features.meadow[0], z - features.meadow[2]);
    if (meadow > 14 && rand() < 0.45) continue;
    off.set([x, islandHeight(x, z) - 0.02, z], n * 3);
    yaw[n] = rand() * Math.PI;
    scale[n] = 0.55 + rand() * 0.65 + (meadow < 10 ? 0.25 : 0);
    phase[n] = rand() * Math.PI * 2;
    n++;
  }
  g.setAttribute("aOffset", new InstancedBufferAttribute(off, 3));
  g.setAttribute("aYaw", new InstancedBufferAttribute(yaw, 1));
  g.setAttribute("aScale", new InstancedBufferAttribute(scale, 1));
  g.setAttribute("aPhase", new InstancedBufferAttribute(phase, 1));
  g.instanceCount = n;
  return g;
}

export function Grass({ count }: { count: number }) {
  const geo = useMemo(() => bladeGeometry(count), [count]);
  useEffect(() => () => geo.dispose(), [geo]);
  const mat = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: grassVertex,
        fragmentShader: grassFragment,
        side: DoubleSide,
        fog: true,
        uniforms: UniformsUtils.merge([
          UniformsLib.fog,
          { uTime: { value: 0 }, uBase: { value: new Color() }, uTip: { value: new Color() } },
        ]),
      }),
    [],
  );
  useFrame(() => {
    mat.uniforms.uTime.value = world.time;
    mat.uniforms.uBase.value.copy(world.colors.grassBase);
    mat.uniforms.uTip.value.copy(world.colors.grassTip);
  });
  return <mesh geometry={geo} material={mat} frustumCulled={false} />;
}
