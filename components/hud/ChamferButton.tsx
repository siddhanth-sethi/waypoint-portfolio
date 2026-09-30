// ChamferButton — inspired by KPR's cut-corner SIGN IN; hover sweep + scramble + diagonal arrow (brief §6.5).
"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { ScrambleText } from "./ScrambleText";

type Common = {
  label: string;
  variant?: "primary" | "secondary" | "ghost";
  size?: "md" | "sm";
  /** Trailing glyph: ↗ moves up-right on hover, ↓ moves down. */
  arrow?: "up-right" | "down" | null;
  icon?: ReactNode;
  className?: string;
  /** Visible keyboard hint, e.g. "R". */
  kbd?: string;
};

type AsLink = Common & { href: string; onClick?: never; type?: never; external?: boolean };
type AsButton = Common & { href?: never; onClick?: () => void; type?: "button" | "submit" };

const tone = {
  primary: {
    wrap: "text-bg [--chamfer-border:var(--text)]",
    bg: "bg-text",
    sweep: "bg-accent",
    label: "",
  },
  secondary: {
    wrap: "text-text [--chamfer-border:var(--line-strong)] hover:[--chamfer-border:var(--text)]",
    bg: "bg-transparent",
    sweep: "bg-text",
    label: "group-hover:text-bg group-focus-visible:text-bg transition-colors duration-300",
  },
  ghost: {
    wrap: "text-text [--chamfer-border:transparent] hover:[--chamfer-border:var(--line-strong)]",
    bg: "bg-transparent",
    sweep: "bg-transparent",
    label: "",
  },
} as const;

export function ChamferButton(props: AsLink | AsButton) {
  const {
    label,
    variant = "primary",
    size = "md",
    arrow = null,
    icon,
    className = "",
    kbd,
  } = props;
  const [hovers, setHovers] = useState(0);
  const t = tone[variant];
  const sizing =
    size === "md"
      ? "min-h-11 px-5 gap-3 [--cut:12px]"
      : "min-h-11 lg:min-h-9 px-3.5 gap-2 [--cut:9px]";

  const inner = (
    <>
      <span className={`chamfer-bg ${t.bg}`} />
      <span className={`chamfer-sweep ${t.sweep}`} />
      {icon && <span className={`shrink-0 ${t.label}`}>{icon}</span>}
      <ScrambleText
        text={label}
        trigger="none"
        replay={hovers}
        className={`type-label whitespace-nowrap ${t.label}`}
      />
      {kbd && (
        <kbd className={`type-label hidden opacity-60 lg:inline ${t.label}`} aria-hidden="true">
          {kbd}
        </kbd>
      )}
      {arrow && (
        <span
          aria-hidden="true"
          className={`type-label transition-transform duration-300 ease-(--ease-out) ${t.label} ${
            arrow === "up-right"
              ? "group-hover:translate-x-[3px] group-hover:-translate-y-[3px]"
              : "group-hover:translate-y-[3px]"
          }`}
        >
          {arrow === "up-right" ? "↗" : "↓"}
        </span>
      )}
    </>
  );

  // Primary buttons pull the custom cursor within 40px (brief §9.8).
  const magnet = variant === "primary" ? { "data-magnet": "" } : {};
  const cls = `chamfer group inline-flex items-center justify-center select-none ${sizing} ${t.wrap} ${className}`;
  const onEnter = () => setHovers((h) => h + 1);

  if ("href" in props && props.href) {
    const external = props.external ?? /^https?:|^mailto:/.test(props.href);
    return external ? (
      <a
        {...magnet}
        href={props.href}
        className={cls}
        onMouseEnter={onEnter}
        target={props.href.startsWith("http") ? "_blank" : undefined}
        rel={props.href.startsWith("http") ? "noreferrer" : undefined}
      >
        {inner}
      </a>
    ) : (
      <Link {...magnet} href={props.href} className={cls} onMouseEnter={onEnter}>
        {inner}
      </Link>
    );
  }
  return (
    <button
      {...magnet}
      type={(props as AsButton).type ?? "button"}
      onClick={(props as AsButton).onClick}
      className={`${cls} cursor-pointer`}
      onMouseEnter={onEnter}
    >
      {inner}
    </button>
  );
}
