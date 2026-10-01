// photo — Photo Mode state (brief §9.10), shared by the photo bar and the world (a separate chunk, which
// hears it as window events: waypoint:photo, waypoint:photo-set, waypoint:photo-capture).
import { useSyncExternalStore } from "react";

export type PhotoState = { on: boolean; day: number | null; focus: boolean };

let state: PhotoState = { on: false, day: null, focus: false };
const listeners = new Set<() => void>();

function emit(name: string, detail: unknown) {
  dispatchEvent(new CustomEvent(name, { detail }));
  listeners.forEach((l) => l());
}

export function setPhoto(on: boolean) {
  if (on === state.on) return;
  state = { on, day: null, focus: false };
  document.documentElement.toggleAttribute("data-photo", on);
  emit("waypoint:photo", state);
}

export function setPhotoParams(p: Partial<Pick<PhotoState, "day" | "focus">>) {
  state = { ...state, ...p };
  emit("waypoint:photo-set", state);
}

export const getPhoto = () => state;

export function usePhoto(): PhotoState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
    () => state,
  );
}

/** Asks the world for a frame; resolves with a PNG data URL (or null if the world isn't running). */
export function requestCapture(): Promise<string | null> {
  return new Promise((resolve) => {
    const done = (e: Event) => {
      clearTimeout(timer);
      removeEventListener("waypoint:photo-captured", done);
      resolve((e as CustomEvent<string>).detail);
    };
    const timer = window.setTimeout(() => {
      removeEventListener("waypoint:photo-captured", done);
      resolve(null);
    }, 3000);
    addEventListener("waypoint:photo-captured", done);
    dispatchEvent(new Event("waypoint:photo-capture"));
  });
}
