// ui — inspired by game control panels: chamfered mono toggles, a 1px range and readouts shared by both
// simulations. Keyboard-operable, aria-pressed for toggles, ≥44px targets on touch.
"use client";

import type { ReactNode } from "react";

export function SimButton({
  children,
  pressed,
  onClick,
  tone = "default",
  disabled,
  title,
}: {
  children: ReactNode;
  pressed?: boolean;
  onClick: () => void;
  tone?: "default" | "warn";
  disabled?: boolean;
  title?: string;
}) {
  const on = !!pressed;
  return (
    <button
      type="button"
      aria-pressed={pressed === undefined ? undefined : on}
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`chamfer type-label inline-flex min-h-11 cursor-pointer items-center gap-2 px-3 [--cut:8px] disabled:cursor-not-allowed disabled:opacity-40 lg:min-h-9 ${
        on
          ? tone === "warn"
            ? "text-accent-2 [--chamfer-border:var(--accent-2)]"
            : "text-bg [--chamfer-border:var(--text)]"
          : "text-text-muted hover:text-text"
      }`}
    >
      <span aria-hidden="true" className={`chamfer-bg ${on && tone !== "warn" ? "bg-text" : ""}`} />
      {on && tone === "warn" && <span aria-hidden="true">◆</span>}
      {children}
    </button>
  );
}

export function Readout({
  label,
  value,
  tone,
  className = "",
}: {
  label: string;
  value: ReactNode;
  tone?: "warn" | "ok";
  className?: string;
}) {
  return (
    <div className={`min-w-0 ${className}`}>
      <dt className="type-label text-text-muted truncate">{label}</dt>
      <dd
        className={`mt-1 font-mono text-sm tabular-nums ${
          tone === "warn" ? "text-accent-2" : tone === "ok" ? "text-accent" : "text-text"
        }`}
      >
        {value}
      </dd>
    </div>
  );
}

/** Reads the palette from CSS so canvases follow Day / Night. */
export function readPalette() {
  const cs = getComputedStyle(document.documentElement);
  const v = (n: string) => cs.getPropertyValue(n).trim();
  return {
    bg: v("--bg"),
    elev: v("--bg-elev"),
    line: v("--line"),
    lineStrong: v("--line-strong"),
    text: v("--text"),
    muted: v("--text-muted"),
    ok: v("--accent"),
    bad: v("--accent-2"),
    ice: v("--accent-3"),
    mono: v("--font-geist-mono") || "monospace",
  };
}
export type Palette = ReturnType<typeof readPalette>;
