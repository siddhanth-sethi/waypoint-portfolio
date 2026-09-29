// theme — Night / Day as a data attribute on <html>, persisted in localStorage("theme"). Replaces
// next-themes to stay inside the JS budget (D-026). The pre-paint script lives in app/layout.tsx.
"use client";

import { useSyncExternalStore } from "react";

export type Theme = "night" | "day";
const EVENT = "waypoint:theme";

export const themeScript = `try{var t=localStorage.getItem("theme");document.documentElement.dataset.theme=t==="day"?"day":"night"}catch(e){}`;

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function useTheme(): [Theme, (t: Theme) => void] {
  const theme = useSyncExternalStore(
    subscribe,
    () => (document.documentElement.dataset.theme === "day" ? "day" : "night"),
    () => "night" as Theme,
  );
  return [theme, setTheme];
}

export function setTheme(t: Theme) {
  document.documentElement.dataset.theme = t;
  try {
    localStorage.setItem("theme", t);
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}
