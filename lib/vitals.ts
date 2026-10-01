// vitals — Core Web Vitals for Scan Mode's perf HUD (brief §9.4), via the web-vitals library. Started on
// idle by the motion layer; LCP and CLS are read from buffered entries, INP from interactions after that.
export type Vitals = { lcp?: number; cls?: number; inp?: number };

export const vitals: Vitals = {};
let started = false;

export function startVitals() {
  if (started) return;
  started = true;
  import("web-vitals").then(({ onLCP, onCLS, onINP }) => {
    const opts = { reportAllChanges: true };
    onLCP((m) => (vitals.lcp = m.value), opts);
    onCLS((m) => (vitals.cls = m.value), opts);
    onINP((m) => (vitals.inp = m.value), opts);
  });
}
