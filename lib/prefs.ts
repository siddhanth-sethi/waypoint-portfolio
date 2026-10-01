// prefs — Settings writers for motion and HUD opacity. The pre-paint script (lib/prepaint.ts) reads the
// same keys, so a saved choice applies before first paint on the next visit.

export type MotionPref = "full" | "reduced";

export function readMotionPref(): MotionPref | null {
  const m = document.documentElement.dataset.motion;
  return m === "full" || m === "reduced" ? m : null;
}

export function setMotionPref(m: MotionPref) {
  document.documentElement.dataset.motion = m;
  try {
    localStorage.setItem("waypoint:motion", m);
  } catch {}
  window.dispatchEvent(new Event("waypoint:motion"));
}

export function readHud(): number {
  const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--hud-alpha"));
  return v >= 0.4 && v <= 1 ? v : 1;
}

export function setHud(v: number) {
  const a = Math.min(1, Math.max(0.4, v));
  document.documentElement.style.setProperty("--hud-alpha", String(a));
  try {
    localStorage.setItem("waypoint:hud", String(a));
  } catch {}
}

// ── Graphics (brief §8.4) ────────────────────────────────────────────────────────────────────────
export type GraphicsChoice = "auto" | "ultra" | "high" | "medium" | "low" | "off";
const GRAPHICS: GraphicsChoice[] = ["auto", "ultra", "high", "medium", "low", "off"];

export function readGraphics(): GraphicsChoice {
  try {
    const g = localStorage.getItem("waypoint:graphics") as GraphicsChoice | null;
    if (g && GRAPHICS.includes(g)) return g;
  } catch {}
  return "auto";
}

export function setGraphics(g: GraphicsChoice) {
  try {
    localStorage.setItem("waypoint:graphics", g);
    // A deliberate choice clears the automatic step-down cap for this session.
    sessionStorage.removeItem("waypoint:tier-cap");
  } catch {}
  window.dispatchEvent(new Event("waypoint:graphics"));
}
