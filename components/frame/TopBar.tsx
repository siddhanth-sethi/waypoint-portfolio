// TopBar — inspired by KPR: monogram left, mono nav with ■ on the active item, chamfered action right.
"use client";

import Link from "next/link";
import { ChamferButton } from "@/components/hud/ChamferButton";
import { IconMap, IconPlay, IconSearch, IconSettings, IconSkip } from "@/components/hud/Icons";
import { requestOverlay, type Overlay } from "@/lib/bus";
import { ScrambleText } from "@/components/hud/ScrambleText";
import { Monogram } from "./Emblem";
import { useActiveSection } from "./useActiveSection";

export type NavItem = { id: string; label: string };

type Props = {
  nav: readonly NavItem[];
  /** All section ids in order, for the scroll-spy. */
  spy: readonly string[];
  initial: string;
  monogram: string;
  mode: "full" | "recruiter";
  labels: { recruiter: string; explore: string; home: string };
};

export function TopBar({ nav, spy, initial, monogram, mode, labels }: Props) {
  const active = useActiveSection(spy, initial);

  return (
    <header className="border-line flex h-(--topbar-h) items-stretch border-b">
      <Link
        href="/"
        className="border-line hover:text-accent flex w-14 shrink-0 items-center justify-center border-r transition-colors lg:w-(--rail-w)"
      >
        <Monogram text={monogram} />
        <span className="sr-only"> · {labels.home}</span>
      </Link>

      {nav.length > 0 && (
        <nav
          aria-label="Sections"
          className="hidden flex-1 items-center justify-center gap-7 xl:flex"
        >
          {nav.map((w) => {
            const on = w.id === active;
            return (
              <a
                key={w.id}
                href={`#${w.id}`}
                aria-current={on ? "location" : undefined}
                className={`type-label flex min-h-11 items-center gap-2 transition-colors ${
                  on ? "text-text" : "text-text-muted hover:text-text"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`size-[5px] ${on ? "bg-text" : "bg-transparent"}`}
                />
                <ScrambleText text={w.label} trigger="mount" />
              </a>
            );
          })}
        </nav>
      )}

      <div className="ml-auto flex items-center gap-1 pr-2 lg:gap-2 lg:pr-3">
        {mode === "full" && (
          <>
            <IconButton label="Site map (M)" overlay="map">
              <IconMap width={16} height={16} />
            </IconButton>
            <IconButton label="Search (⌘K)" overlay="palette" className="hidden lg:grid">
              <IconSearch width={16} height={16} />
            </IconButton>
            <IconButton label="Settings (Esc)" overlay="settings">
              <IconSettings width={16} height={16} />
            </IconButton>
          </>
        )}
        {mode === "full" ? (
          <ChamferButton
            href="/?mode=recruiter"
            label={labels.recruiter}
            size="sm"
            variant="primary"
            icon={<IconSkip width={13} height={13} />}
          />
        ) : (
          <ChamferButton
            href="/"
            label={labels.explore}
            size="sm"
            variant="secondary"
            icon={<IconPlay width={13} height={13} />}
          />
        )}
      </div>
    </header>
  );
}

function IconButton({
  label,
  overlay,
  className = "grid",
  children,
}: {
  label: string;
  overlay: Overlay;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={() => requestOverlay(overlay)}
      aria-label={label}
      title={label}
      aria-haspopup="dialog"
      className={`text-text-muted hover:text-text size-11 cursor-pointer place-items-center transition-colors ${className}`}
    >
      {children}
    </button>
  );
}
