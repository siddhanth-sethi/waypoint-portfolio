// PostFX — the cinematic layer, scaled by tier (brief §8.4): bloom from Medium up, god rays from the sun
// (or moon) on High and Ultra, a soft vignette, and a final hue clamp so no mix of glows can ever produce
// red or orange on screen (Hard Rules 1–2). Low renders without post-processing at all.
"use client";

import { useFrame } from "@react-three/fiber";
import { Bloom, EffectComposer, GodRays, Vignette } from "@react-three/postprocessing";
import { BlendFunction, Effect, KernelSize } from "postprocessing";
import { useMemo, useState } from "react";
import { Mesh, MeshBasicMaterial } from "three";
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

export function PostFX({ godRays, multisampling }: { godRays: boolean; multisampling: number }) {
  const clamp = useMemo(() => new HueClampEffect(), []);
  const [sun, setSun] = useState<Mesh | null>(null);
  const sunMat = useMemo(
    () => new MeshBasicMaterial({ transparent: true, fog: false, depthWrite: false }),
    [],
  );

  useFrame(({ camera }) => {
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
        <Vignette offset={0.3} darkness={0.45} blendFunction={BlendFunction.NORMAL} />
        <primitive object={clamp} />
      </EffectComposer>
    </>
  );
}
