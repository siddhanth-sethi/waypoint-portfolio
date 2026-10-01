// Sky — inspired by painterly open-world skies: a gradient dome with an analytic sun/moon, a sea of drifting
// cloud layers below the island, and a distant beam of light rising into the sky (brief §8.1, §10.01).
"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo } from "react";
import {
  AdditiveBlending,
  BackSide,
  Color,
  DoubleSide,
  ShaderMaterial,
  UniformsLib,
  UniformsUtils,
} from "three";
import { features } from "@/lib/world/layout";
import { beamFragment, beamVertex, cloudFragment, cloudVertex } from "@/shaders/world";
import { skyFragment, skyVertex } from "@/shaders/sky";
import { accents, world } from "./state";

export function Sky() {
  const mat = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: skyVertex,
        fragmentShader: skyFragment,
        side: BackSide,
        depthWrite: false,
        uniforms: {
          uZenith: { value: world.colors.zenith },
          uHorizon: { value: world.colors.horizon },
          uBand: { value: world.colors.band },
          uFog: { value: world.colors.fog },
          uLight: { value: world.colors.light },
          uSunDir: { value: world.sunDir },
          uDay: { value: 0 },
        },
      }),
    [],
  );
  useFrame(() => {
    mat.uniforms.uDay.value = world.day;
  });
  return (
    <mesh material={mat} renderOrder={-10} frustumCulled={false}>
      <sphereGeometry args={[900, 48, 24]} />
    </mesh>
  );
}

const LAYERS = [
  { y: -15, scale: 0.0065, alpha: 0.95, seed: 0 },
  { y: -21, scale: 0.009, alpha: 0.8, seed: 13.7 },
  { y: -30, scale: 0.0042, alpha: 0.9, seed: 41.2 },
];

export function Clouds({ animated }: { animated: boolean }) {
  const mats = useMemo(
    () =>
      LAYERS.map(
        (l) =>
          new ShaderMaterial({
            vertexShader: cloudVertex,
            fragmentShader: cloudFragment,
            transparent: true,
            depthWrite: false,
            fog: true,
            side: DoubleSide,
            uniforms: UniformsUtils.merge([
              UniformsLib.fog,
              {
                uLit: { value: new Color() },
                uShade: { value: new Color() },
                uTime: { value: 0 },
                uScale: { value: l.scale },
                uAlpha: { value: l.alpha },
                uSeed: { value: l.seed },
              },
            ]),
          }),
      ),
    [],
  );
  useFrame(() => {
    for (const m of mats) {
      m.uniforms.uLit.value.copy(world.colors.cloudLit);
      m.uniforms.uShade.value.copy(world.colors.cloudShade);
      if (animated) m.uniforms.uTime.value = world.time;
    }
  });
  return (
    <>
      {LAYERS.map((l, i) => (
        <mesh
          key={i}
          material={mats[i]}
          position={[0, l.y, 0]}
          rotation-x={-Math.PI / 2}
          renderOrder={-5 + i}
        >
          <planeGeometry args={[1300, 1300]} />
        </mesh>
      ))}
    </>
  );
}

export function Beam() {
  const mat = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: beamVertex,
        fragmentShader: beamFragment,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        side: DoubleSide,
        uniforms: {
          uColor: { value: accents.ice.clone().lerp(accents.mint, 0.35) },
          uAlpha: { value: 0.5 },
        },
      }),
    [],
  );
  useFrame(() => {
    mat.uniforms.uAlpha.value = 0.12 + 0.2 * (1 - world.day);
  });
  const [x, y, z] = features.beam;
  return (
    <mesh material={mat} position={[x, y + 450, z]} frustumCulled={false}>
      <cylinderGeometry args={[3, 6, 900, 20, 1, true]} />
    </mesh>
  );
}
