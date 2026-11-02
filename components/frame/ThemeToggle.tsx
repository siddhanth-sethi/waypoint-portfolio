// ThemeToggle — Night / Day. Day and Night are the world's time of day (brief §8.3); Real time lives in Settings.
"use client";

import { IconMoon, IconSun } from "@/components/hud/Icons";
import { useTheme } from "@/lib/theme";

type Labels = { night: string; day: string; toDay: string; toNight: string };

/** Labels come from the server (content/ui) as props, so the copy module stays out of the client bundle. */
export function ThemeToggle({ labels, className = "" }: { labels: Labels; className?: string }) {
  const [theme, setTheme] = useTheme();
  const isDay = theme === "day";
  return (
    <button
      type="button"
      onClick={() => setTheme(isDay ? "night" : "day")}
      className={`type-label text-text-muted hover:text-text inline-flex min-h-11 cursor-pointer items-center gap-2 transition-colors ${className}`}
      // The accessible name starts with the visible word, as WCAG 2.5.3 asks.
      aria-label={isDay ? `${labels.day}, ${labels.toNight}` : `${labels.night}, ${labels.toDay}`}
    >
      {isDay ? <IconMoon /> : <IconSun />}
      <span aria-hidden="true">{isDay ? labels.day : labels.night}</span>
    </button>
  );
}
