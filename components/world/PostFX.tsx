// PostFX — the cinematic layer, scaled by tier (brief §8.4): bloom from Medium up, god rays from the sun
// (or moon) on High and Ultra, a soft vignette, and a final hue clamp so no mix of glows can ever produce
// red or orange on screen (Hard Rules 1–2). Low renders without post-processing at all.
"use client";

import { useFrame } from "@react-three/fiber";
import {
  Bloom,
  DepthOfField,
  EffectComposer,
  GodRays,
  Vignette,
} from "@react-three/postprocessing";
import { BlendFunction, Effect, EffectAttribute, KernelSize } from "postprocessing";
import { useEffect, useMemo, useState } from "react";
import { Mesh, MeshBasicMaterial, Uniform, Vector2 } from "three";
import { hueClamp } from "@/shaders/common";
import { world } from "./state";

class HueClampEffect extends Effect {
  constructor() {
    super(
      "HueClamp",
      /* glsl */ `
${hueClamp}
void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  outputColor = vec4(clampHue(inputColor.rgb), inputColor.a);
}`,
    );
  }
}

/**
 * Scan Mode's look behind the curtain (brief §9.4): silhouettes from a depth Laplacian, drawn in a cyan →
 * violet wireframe that is revealed behind an expanding wave from the pointer.
 */
class ScanEffect extends Effect {
  constructor() {
    super(
      "Scan",
      /* glsl */ `
uniform float uScan;
uniform vec2 uOrigin;
uniform float uRadius;
uniform float uAspect;
void mainImage(const in vec4 inputColor, const in vec2 uv, const in float depth, out vec4 outputColor) {
  if (uScan < 0.001) { outputColor = inputColor; return; }
  float z = getViewZ(depth);
  float lap = abs(getViewZ(readDepth(uv + vec2(texelSize.x, 0.0))) + getViewZ(readDepth(uv - vec2(texelSize.x, 0.0)))
    + getViewZ(readDepth(uv + vec2(0.0, texelSize.y))) + getViewZ(readDepth(uv - vec2(0.0, texelSize.y))) - 4.0 * z);
  float edge = smoothstep(0.02, 0.09, lap / max(1.0, -z));
  float dist = length((uv - uOrigin) * vec2(uAspect, 1.0));
  float ring = exp(-pow((dist - uRadius) * 16.0, 2.0));
  float revealed = smoothstep(uRadius + 0.03, uRadius - 0.03, dist);
  vec3 tint = mix(vec3(0.38, 0.75, 1.0), vec3(0.62, 0.52, 0.98), uv.y);
  vec3 col = inputColor.rgb + tint * (edge * (0.6 * revealed + 1.4 * ring) + ring * 0.06) * uScan;
  outputColor = vec4(col, inputColor.a);
}`,
      {
        attributes: EffectAttribute.DEPTH,
        uniforms: new Map<string, Uniform>([
          ["uScan", new Uniform(0)],
          ["uOrigin", new Uniform(new Vector2(0.5, 0.5))],
          ["uRadius", new Uniform(0)],
          ["uAspect", new Uniform(1)],
        ]),
      },
    );
  }
}

export function PostFX({ godRays, multisampling }: { godRays: boolean; multisampling: number }) {
  const clamp = useMemo(() => new HueClampEffect(), []);
  const scan = useMemo(() => new ScanEffect(), []);
  const [focus, setFocus] = useState(false);
  useEffect(() => {
    const on = () => setFocus(world.photo.on && world.photo.focus);
    addEventListener("waypoint:photo", on);
    addEventListener("waypoint:photo-set", on);
    return () => {
      removeEventListener("waypoint:photo", on);
      removeEventListener("waypoint:photo-set", on);
    };
  }, []);
  const [sun, setSun] = useState<Mesh | null>(null);
  const sunMat = useMemo(
    () => new MeshBasicMaterial({ transparent: true, fog: false, depthWrite: false }),
    [],
  );

  useFrame(({ camera, size }, dt) => {
    const u = scan.uniforms;
    const s = world.scan;
    const k = u.get("uScan")!;
    k.value += ((s.on ? 1 : 0) - k.value) * Math.min(1, dt * 6);
    if (k.value > 0.001) {
      u.get("uOrigin")!.value.set(s.x / size.width, 1 - s.y / size.height);
      u.get("uRadius")!.value = ((performance.now() - s.since) / 1000) * 1.4;
      u.get("uAspect")!.value = size.width / Math.max(1, size.height);
    }
    if (!sun) return;
    // Anchored to the camera, so it sits exactly on the sky's sun/moon disc (no parallax double).
    sun.position.copy(camera.position).addScaledVector(world.sunDir, 420);
    sunMat.color.copy(world.colors.light);
    sunMat.opacity = 0.18 + 0.82 * world.day;
  });

  return (
    <>
      {godRays && (
        <mesh ref={setSun} material={sunMat}>
          <sphereGeometry args={[4.5, 16, 12]} />
        </mesh>
      )}
      <EffectComposer multisampling={multisampling} enableNormalPass={false}>
        <Bloom mipmapBlur intensity={0.75} luminanceThreshold={0.82} luminanceSmoothing={0.2} />
        <>
          {godRays && sun ? (
            <GodRays
              sun={sun}
              samples={40}
              density={0.92}
              decay={0.93}
              weight={0.35}
              exposure={0.35}
              kernelSize={KernelSize.SMALL}
              blur
            />
          ) : null}
        </>
        <>
          {focus ? (
            <DepthOfField target={world.focusTarget} focalLength={0.025} bokehScale={4} />
          ) : null}
        </>
        <primitive object={scan} />
        <Vignette offset={0.3} darkness={0.45} blendFunction={BlendFunction.NORMAL} />
        <primitive object={clamp} />
      </EffectComposer>
    </>
  );
}
