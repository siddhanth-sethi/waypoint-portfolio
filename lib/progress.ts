// progress — visited waypoints, unlocked achievements and session time, persisted in localStorage.
// Used only by the lazy motion layer. Achievement toasts are paced: at most one per 20s, queued, and
// logged silently (no toast) with reduced motion (brief §9.7).
import { useSyncExternalStore } from "react";
import { achievements } from "@/content/achievements";
import { prefersReducedMotion } from "./hooks";
import { actions } from "./store";

type Progress = { visited: string[]; unlocked: Record<string, number> };

const KEY = "waypoint:progress";
const SESSION = "waypoint:session-start";
const GAP = 20_000;

function load(): Progress {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) ?? "");
    if (Array.isArray(p.visited) && p.unlocked && typeof p.unlocked === "object") return p;
  } catch {}
  return { visited: [], unlocked: {} };
}

let state: Progress = typeof window === "undefined" ? { visited: [], unlocked: {} } : load();
const listeners = new Set<() => void>();

function commit(next: Progress) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {}
  listeners.forEach((l) => l());
}

export function useProgress(): Progress {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
    () => state,
  );
}

export function sessionStart(): number {
  try {
    const s = Number(sessionStorage.getItem(SESSION));
    if (s) return s;
    const now = Date.now();
    sessionStorage.setItem(SESSION, String(now));
    return now;
  } catch {
    return Date.now();
  }
}

export function visit(id: string) {
  if (state.visited.includes(id)) return;
  commit({ ...state, visited: [...state.visited, id] });
}

const queue: string[] = [];
let lastShown = 0;
let timer = 0;

function drain() {
  if (timer || !queue.length) return;
  const wait = Math.max(0, lastShown + GAP - Date.now());
  timer = window.setTimeout(() => {
    timer = 0;
    const a = achievements.find((x) => x.id === queue.shift());
    if (a) {
      actions.pushToast({ kind: "achievement", title: a.title, description: a.description });
      lastShown = Date.now();
    }
    drain();
  }, wait);
}

export function unlock(id: string) {
  const a = achievements.find((x) => x.id === id && x.available);
  if (!a || state.unlocked[id]) return;
  commit({ ...state, unlocked: { ...state.unlocked, [id]: Date.now() } });
  if (prefersReducedMotion()) return;
  queue.push(id);
  drain();
}

export function resetProgress() {
  commit({ visited: [], unlocked: {} });
  try {
    for (const k of ["waypoint:hinted", "waypoint:booted", SESSION]) {
      localStorage.removeItem(k);
      sessionStorage.removeItem(k);
    }
  } catch {}
}
