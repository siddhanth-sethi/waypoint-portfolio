// LabControls — Checkpoint 1 switches: theme and display-font candidate. Lab-only.
"use client";

import { useEffect, useState } from "react";
import { ThemeToggle } from "@/components/frame/ThemeToggle";
import { useHydrated } from "@/lib/useHydrated";

const FONTS = [
  { id: "unbounded", label: "Unbounded" },
  { id: "syne", label: "Syne ExtraBold" },
  { id: "space", label: "Space Grotesk Bold" },
] as const;

type FontId = (typeof FONTS)[number]["id"];

function readFont(): FontId {
  try {
    const v = localStorage.getItem("lab:display");
    if (FONTS.some((f) => f.id === v)) return v as FontId;
  } catch {}
  return "unbounded";
}

export function LabControls() {
  const hydrated = useHydrated();
  const [picked, setPicked] = useState<FontId | null>(null);
  // Last-viewed candidate is a per-viewer convenience; SSR and first paint use the default.
  const font = picked ?? (hydrated ? readFont() : "unbounded");

  useEffect(() => {
    document.documentElement.dataset.display = font;
    try {
      localStorage.setItem("lab:display", font);
    } catch {}
  }, [font]);

  useEffect(
    () => () => {
      delete document.documentElement.dataset.display;
    },
    [],
  );

  return (
    <div className="border-line flex flex-wrap items-center gap-x-6 gap-y-2 border-y py-2">
      <ThemeToggle />
      <div role="radiogroup" aria-label="Display font" className="flex flex-wrap gap-1">
        {FONTS.map((f) => (
          <button
            key={f.id}
            role="radio"
            aria-checked={font === f.id}
            onClick={() => setPicked(f.id)}
            className={`type-label min-h-11 cursor-pointer px-3 transition-colors ${
              font === f.id ? "text-text" : "text-text-muted hover:text-text"
            }`}
          >
            {font === f.id ? `[ ${f.label} ]` : f.label}
          </button>
        ))}
      </div>
    </div>
  );
}
