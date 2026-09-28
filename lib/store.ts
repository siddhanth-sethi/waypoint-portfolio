// store — global UI state (brief §12). Grows phase by phase; Phase 1 holds overlays and toasts.
import { create } from "zustand";

export type Overlay = "map" | "settings" | null;

export type Toast = {
  id: number;
  title: string;
  description?: string;
  /** Achievements get the pale-gold sigil; utility toasts (e.g. "copied") do not. */
  kind: "achievement" | "info";
};

type UiState = {
  overlay: Overlay;
  openOverlay: (o: Overlay) => void;
  toasts: Toast[];
  pushToast: (t: Omit<Toast, "id">) => void;
  dismissToast: (id: number) => void;
};

let nextId = 1;

export const useUi = create<UiState>((set) => ({
  overlay: null,
  openOverlay: (overlay) => set({ overlay }),
  toasts: [],
  pushToast: (t) => set((s) => ({ toasts: [...s.toasts, { ...t, id: nextId++ }] })),
  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));
