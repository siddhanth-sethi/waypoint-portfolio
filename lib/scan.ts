// scan — Scan Mode state (brief §9.4), shared by the overlay, the simulations and the world. A tiny external
// store; the world (a separate chunk) also hears it as a `waypoint:scan` window event.
import { useSyncExternalStore } from "react";

export type ScanState = { on: boolean; x: number; y: number; since: number };

let state: ScanState = { on: false, x: 0, y: 0, since: 0 };
const listeners = new Set<() => void>();

export function setScan(on: boolean, x = innerWidth / 2, y = innerHeight / 2) {
  if (on === state.on) return;
  state = { on, x, y, since: performance.now() };
  document.documentElement.toggleAttribute("data-scan", on);
  dispatchEvent(new CustomEvent("waypoint:scan", { detail: state }));
  listeners.forEach((l) => l());
}

export const getScan = () => state;

export function useScan(): ScanState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
    () => state,
  );
}
