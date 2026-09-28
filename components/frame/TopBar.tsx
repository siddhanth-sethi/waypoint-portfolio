// TopBar — inspired by KPR: monogram left, mono nav with ■ on the active item, chamfered action right.
"use client";

import { Map as MapIcon, Settings, SkipForward } from "lucide-react";
import Link from "next/link";
import { waypoints } from "@/content/waypoints";
import { ui } from "@/content/ui";
import { useUi } from "@/lib/store";
import { ChamferButton } from "@/components/hud/ChamferButton";
import { ScrambleText } from "@/components/hud/ScrambleText";
import { Monogram } from "./Emblem";

type Props = { active?: string; enabled?: ReadonlySet<string> };

export function TopBar({ active, enabled }: Props) {
  const open = useUi((s) => s.openOverlay);
  const items = waypoints.filter((w) => w.nav && (!enabled || enabled.has(w.id)));

  return (
    <header className="border-line flex h-(--topbar-h) items-stretch border-b">
      <Link
        href="/"
        aria-label="Siddhanth Sethi, home"
        className="border-line hover:text-accent flex w-14 shrink-0 items-center justify-center border-r transition-colors lg:w-(--rail-w)"
      >
        <Monogram text={ui.monogram} />
      </Link>

      <nav
        aria-label="Sections"
        className="hidden flex-1 items-center justify-center gap-7 xl:flex"
      >
        {items.map((w) => {
          const on = w.id === active;
          return (
            <a
              key={w.id}
              href={`#${w.id}`}
              aria-current={on ? "location" : undefined}
              className={`type-label flex items-center gap-2 transition-colors ${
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

      <div className="ml-auto flex items-center gap-1 pr-2 lg:gap-2 lg:pr-3">
        <IconButton label={`${ui.map} (M)`} onClick={() => open("map")}>
          <MapIcon size={16} strokeWidth={1.5} />
        </IconButton>
        <IconButton label={`${ui.settings} (Esc)`} onClick={() => open("settings")}>
          <Settings size={16} strokeWidth={1.5} />
        </IconButton>
        <ChamferButton
          href="/?mode=recruiter"
          label={ui.recruiterMode}
          size="sm"
          variant="primary"
          icon={<SkipForward size={13} strokeWidth={1.5} aria-hidden="true" />}
          className="ml-1"
        />
      </div>
    </header>
  );
}

function IconButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="text-text-muted hover:text-text grid size-11 cursor-pointer place-items-center transition-colors"
    >
      {children}
    </button>
  );
}
