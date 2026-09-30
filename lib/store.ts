// store — global UI state (brief §12) as a tiny external store (no dependency, D-026).
// Toasts and the open overlay live here; progress (visited, achievements) is in lib/progress.ts.
import { useSyncExternalStore } from "react";
import type { Overlay } from "./bus";

export type Toast = {
  id: number;
  title: string;
  description?: string;
  /** Achievements get the pale-gold sigil; utility toasts (e.g. "copied") do not. */
  kind: "achievement" | "info";
};

type State = { toasts: Toast[]; overlay: Overlay | null };

let state: State = { toasts: [], overlay: null };
const listeners = new Set<() => void>();
let nextId = 1;

function set(next: Partial<State>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

export const actions = {
  pushToast: (t: Omit<Toast, "id">) => set({ toasts: [...state.toasts, { ...t, id: nextId++ }] }),
  dismissToast: (id: number) => set({ toasts: state.toasts.filter((t) => t.id !== id) }),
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
