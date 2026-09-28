// ThemeToggle — Night / Day. Day and Night are the world's time of day (brief §8.3); Real time arrives with Settings.
"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useHydrated } from "@/lib/useHydrated";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useHydrated();
  const isDay = mounted && resolvedTheme === "day";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDay ? "night" : "day")}
      className={`type-label text-text-muted hover:text-text inline-flex min-h-11 cursor-pointer items-center gap-2 transition-colors ${className}`}
      aria-label={isDay ? "Switch to night" : "Switch to day"}
    >
      {isDay ? <Moon size={14} strokeWidth={1.5} /> : <Sun size={14} strokeWidth={1.5} />}
      <span aria-hidden="true">{isDay ? "Day" : "Night"}</span>
    </button>
  );
}
