// sky — gradient dome with an analytic sun and moon (brief §8.1, §8.3). Zenith → horizon, plus a teal band
// low on the horizon that blooms at blue hour. Hue-clamped, so it can never produce a red or orange sky.
import { hueClamp } from "./common";

export const skyVertex = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_Position = p.xyww; // always at the far plane
}
`;

export const skyFragment = /* glsl */ `
uniform vec3 uZenith;
uniform vec3 uHorizon;
uniform vec3 uBand;
uniform vec3 uFog;
uniform vec3 uLight;
uniform vec3 uSunDir;
uniform float uDay;
varying vec3 vDir;
${hueClamp}
void main() {
  vec3 d = normalize(vDir);
  float h = d.y;
  vec3 col = mix(uHorizon, uZenith, pow(clamp(h, 0.0, 1.0), 0.45));
  // Blue-hour band: strongest when day is near 0.5, hugging the horizon.
  float dusk = 1.0 - abs(uDay - 0.5) * 2.0;
  col = mix(col, uBand, exp(-abs(h) * 9.0) * (0.35 + 0.45 * dusk));
  // Below the horizon the sky sinks into the fog above the cloud sea.
  col = mix(col, uFog, smoothstep(0.0, -0.25, h));

  // One light in the sky: a soft sun by day, a crisp cool moon by night (same direction as the scene light).
  float s = max(dot(d, normalize(uSunDir)), 0.0);
  col += uLight * (pow(s, 900.0) * 1.6 + pow(s, 12.0) * 0.12) * uDay;
  col += uLight * (smoothstep(0.99975, 0.9999, s) * 0.9 + pow(s, 60.0) * 0.06) * (1.0 - uDay);

  gl_FragColor = vec4(clampHue(col), 1.0);
  #include <colorspace_fragment>
}
`;
