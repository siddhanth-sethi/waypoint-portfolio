// world — the procedural materials (brief §8.1): cloud sea, wind-swayed grass, the shard crystal, holographic
// panels, the distant light beam and stars. Every fragment ends in clampHue (shaders/common.ts).
import { hueClamp, noise } from "./common";

// ── Cloud sea: stacked fbm layers, drifting (frozen on Low) ─────────────────────────────────────────
export const cloudVertex = /* glsl */ `
varying vec3 vWorld;
#include <fog_pars_vertex>
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  vec4 mvPosition = viewMatrix * w;
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}
`;

export const cloudFragment = /* glsl */ `
uniform vec3 uLit;
uniform vec3 uShade;
uniform float uTime;
uniform float uScale;
uniform float uAlpha;
uniform float uSeed;
varying vec3 vWorld;
#include <fog_pars_fragment>
${noise}
${hueClamp}
void main() {
  vec2 p = vWorld.xz * uScale + vec2(uTime * 0.012, uTime * 0.004) + uSeed;
  float n = fbm(p) * 0.65 + fbm(p * 2.7 - uTime * 0.01) * 0.35;
  float a = smoothstep(0.38, 0.72, n) * uAlpha;
  a *= 1.0 - smoothstep(380.0, 620.0, length(vWorld.xz)); // soft far edge
  if (a < 0.01) discard;
  vec3 col = mix(uShade, uLit, smoothstep(0.35, 0.85, n));
  gl_FragColor = vec4(col, a);
  #include <fog_fragment>
  gl_FragColor.rgb = clampHue(gl_FragColor.rgb);
  #include <colorspace_fragment>
}
`;

// ── Grass: one instanced blade, swayed by wind in the vertex shader ───────────────────────────────
export const grassVertex = /* glsl */ `
attribute vec3 aOffset;
attribute float aYaw;
attribute float aScale;
attribute float aPhase;
uniform float uTime;
varying float vH;
varying float vShade;
#include <fog_pars_vertex>
${noise}
void main() {
  vec3 p = position;
  float h = p.y;
  vH = h;
  p.y *= aScale;
  float c = cos(aYaw);
  float s = sin(aYaw);
  p = vec3(p.x * c, p.y, p.x * s);
  float sway = sin(uTime * 1.6 + aPhase + aOffset.x * 0.15 + aOffset.z * 0.1) * 0.22;
  float gust = (vnoise(aOffset.xz * 0.04 + vec2(uTime * 0.22, 0.0)) - 0.35) * 0.9;
  float bend = (sway + gust) * h * h * aScale;
  p.x += bend;
  p.z += bend * 0.45;
  p.y -= abs(bend) * 0.25 * h;
  vShade = 0.78 + 0.22 * fract(aPhase * 7.13);
  vec4 mvPosition = modelViewMatrix * vec4(p + aOffset, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}
`;

export const grassFragment = /* glsl */ `
uniform vec3 uBase;
uniform vec3 uTip;
varying float vH;
varying float vShade;
#include <fog_pars_fragment>
${hueClamp}
void main() {
  vec3 col = mix(uBase, uTip, smoothstep(0.0, 1.0, vH)) * vShade;
  gl_FragColor = vec4(col, 1.0);
  #include <fog_fragment>
  gl_FragColor.rgb = clampHue(gl_FragColor.rgb);
  #include <colorspace_fragment>
}
`;

// ── Crystal: ~60 shards assemble from scattered positions (brief §7.4C) ────────────────────────────
// uT is seconds since assembly began; each shard waits aDelay (8ms × index) then flies in over 0.92s with
// expo-out, so the whole crystal lands in 1.4s. Shared by the cheap shader and the physical material.
export const shardPars = /* glsl */ `
attribute vec3 aCenter;
attribute vec3 aScatter;
attribute vec3 aAxis;
attribute float aDelay;
attribute vec3 aBary;
uniform float uT;
varying vec3 vBary;
vec3 rotAxis(vec3 p, vec3 a, float ang) {
  return p * cos(ang) + cross(a, p) * sin(ang) + a * dot(a, p) * (1.0 - cos(ang));
}
float shardE() {
  float k = clamp((uT - aDelay) / 0.92, 0.0, 1.0);
  return k >= 1.0 ? 1.0 : 1.0 - pow(2.0, -10.0 * k);
}
`;

export const shardNormal = /* glsl */ `
float sE = shardE();
float sAng = (1.0 - sE) * 7.0;
vec3 objectNormal = rotAxis(vec3(normal), aAxis, sAng);
`;

export const shardPosition = /* glsl */ `
vBary = aBary;
vec3 transformed = aCenter + aScatter * (1.0 - sE) + rotAxis(position - aCenter, aAxis, sAng) * mix(0.35, 1.0, sE);
`;

export const crystalVertex = /* glsl */ `
${shardPars}
varying vec3 vNormalV;
varying vec3 vViewDir;
void main() {
  ${shardNormal}
  ${shardPosition}
  vec4 mv = modelViewMatrix * vec4(transformed, 1.0);
  vNormalV = normalize(normalMatrix * objectNormal);
  vViewDir = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}
`;

/** Facet edges from barycentrics: bright 1px lines the bloom pass picks up, echoing the HUD's wireframe. */
export const crystalEdge = /* glsl */ `
float crystalEdge() {
  vec3 fw = fwidth(vBary);
  vec3 e = smoothstep(vec3(0.0), fw * 1.4, vBary);
  return 1.0 - min(min(e.x, e.y), e.z);
}
`;

export const crystalFragment = /* glsl */ `
uniform vec3 uMint;
uniform vec3 uIce;
uniform vec3 uViolet;
uniform vec3 uEdge;
uniform float uGlow;
varying vec3 vBary;
varying vec3 vNormalV;
varying vec3 vViewDir;
${hueClamp}
${crystalEdge}
void main() {
  vec3 n = normalize(vNormalV);
  float facing = abs(dot(n, normalize(vViewDir)));
  float rim = pow(1.0 - facing, 2.2);
  vec3 body = mix(uViolet, uIce, n.y * 0.5 + 0.5);
  body = mix(body, uMint, smoothstep(0.2, 0.9, n.x * 0.5 + 0.5) * 0.55);
  vec3 col = body * (0.28 + 0.4 * facing) + uIce * rim * 0.9;
  col += uEdge * crystalEdge() * uGlow;
  gl_FragColor = vec4(clampHue(col), 0.78 + rim * 0.2);
  #include <colorspace_fragment>
}
`;

// ── Holographic panels in the ruins: a thin frame, scanlines, soft fill ───────────────────────────
export const holoVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const holoFragment = /* glsl */ `
uniform vec3 uColor;
uniform float uTime;
uniform float uAlpha;
varying vec2 vUv;
${hueClamp}
void main() {
  vec2 d = min(vUv, 1.0 - vUv);
  float frame = 1.0 - smoothstep(0.0, 0.012, min(d.x, d.y));
  float corner = step(min(d.x, d.y), 0.03) * step(max(d.x, d.y), 0.12);
  float scan = 0.5 + 0.5 * sin(vUv.y * 180.0 - uTime * 2.0);
  float rows = step(0.6, fract(vUv.y * 9.0)) * step(0.12, vUv.x) * step(vUv.x, 0.12 + fract(sin(floor(vUv.y * 9.0) * 12.9) * 43.7) * 0.7);
  float a = frame * 0.9 + corner * 0.8 + 0.06 + scan * 0.04 + rows * 0.18;
  gl_FragColor = vec4(clampHue(uColor * 1.4), a * uAlpha);
  #include <colorspace_fragment>
}
`;

// ── Distant beam of light: an open cylinder, brightest at its core and base ───────────────────────
export const beamVertex = /* glsl */ `
varying vec2 vUv;
varying float vFacing;
void main() {
  vUv = uv;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vFacing = abs(dot(normalize(normalMatrix * normal), normalize(-mv.xyz)));
  gl_Position = projectionMatrix * mv;
}
`;

export const beamFragment = /* glsl */ `
uniform vec3 uColor;
uniform float uAlpha;
varying vec2 vUv;
varying float vFacing;
${hueClamp}
void main() {
  float a = pow(vFacing, 3.0) * pow(1.0 - vUv.y, 1.6) * uAlpha;
  gl_FragColor = vec4(clampHue(uColor), a);
  #include <colorspace_fragment>
}
`;

// ── Stars: twinkling points, visible as night falls ───────────────────────────────────────────────
export const starVertex = /* glsl */ `
attribute float aSize;
attribute float aPhase;
uniform float uTime;
uniform float uPixel;
varying float vTw;
void main() {
  vTw = 0.65 + 0.35 * sin(uTime * (0.6 + aPhase) + aPhase * 40.0);
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = aSize * uPixel;
  gl_Position = projectionMatrix * mv;
}
`;

export const starFragment = /* glsl */ `
uniform vec3 uColor;
uniform float uNight;
varying float vTw;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d) * vTw * uNight;
  if (a < 0.01) discard;
  gl_FragColor = vec4(uColor, a);
  #include <colorspace_fragment>
}
`;
