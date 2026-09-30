// theme — Night / Day / Real time (brief §8.3). The resolved theme is a data attribute on <html>; the mode
// ("night" | "day" | "realtime") is persisted in localStorage("theme"). Real time follows IST: Day from
// 06:00 to 18:00. Replaces next-themes to stay inside the JS budget (D-026).
"use client";

import { useSyncExternalStore } from "react";

export type Theme = "night" | "day";
export type ThemeMode = Theme | "realtime";
const EVENT = "waypoint:theme";

/** Resolved theme for "realtime": IST 06:00–17:59 is Day. */
export function istTheme(now = new Date()): Theme {
  const h = (now.getUTCHours() + 5 + Math.floor((now.getUTCMinutes() + 30) / 60)) % 24;
  return h >= 6 && h < 18 ? "day" : "night";
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function readMode(): ThemeMode {
  try {
    const m = localStorage.getItem("theme");
    if (m === "day" || m === "realtime") return m;
  } catch {}
  return "night";
}

export function useTheme(): [Theme, (t: Theme) => void] {
  const theme = useSyncExternalStore(
    subscribe,
    () => (document.documentElement.dataset.theme === "day" ? "day" : "night"),
    () => "night" as Theme,
  );
  return [theme, setThemeMode];
}

export function useThemeMode(): ThemeMode {
  return useSyncExternalStore(subscribe, readMode, () => "night" as ThemeMode);
}

export function setThemeMode(mode: ThemeMode) {
  document.documentElement.dataset.theme = mode === "realtime" ? istTheme() : mode;
  try {
    localStorage.setItem("theme", mode);
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}
