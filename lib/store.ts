// store — global UI state (brief §12) as a tiny external store (no dependency, D-026): which overlay is open.
import { useSyncExternalStore } from "react";
import type { Overlay } from "./bus";

type State = { overlay: Overlay | null };

let state: State = { overlay: null };
const listeners = new Set<() => void>();

function set(next: Partial<State>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

export const actions = {
  setOverlay: (overlay: Overlay | null) => set({ overlay }),
};

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useUi<T>(select: (s: State & typeof actions) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => select({ ...state, ...actions }),
    () => select({ ...state, ...actions }),
  );
}
