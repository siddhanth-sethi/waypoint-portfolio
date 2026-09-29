// ThemeToggle — Night / Day. Day and Night are the world's time of day (brief §8.3); Real time arrives with Settings.
"use client";

import { IconMoon, IconSun } from "@/components/hud/Icons";
import { useTheme } from "@/lib/theme";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const [theme, setTheme] = useTheme();
  const isDay = theme === "day";
  return (
    <button
      type="button"
      onClick={() => setTheme(isDay ? "night" : "day")}
      className={`type-label text-text-muted hover:text-text inline-flex min-h-11 cursor-pointer items-center gap-2 transition-colors ${className}`}
      aria-label={isDay ? "Switch to night" : "Switch to day"}
    >
      {isDay ? <IconMoon /> : <IconSun />}
      <span aria-hidden="true">{isDay ? "Day" : "Night"}</span>
    </button>
  );
}
