// Frame — inspired by KPR's inset 1px viewport frame, with IGLOO's HUD pushed into the corners (brief §6.4).
import type { ReactNode } from "react";
import { profile } from "@/content/profile";
import { waypoints } from "@/content/waypoints";
import { ui } from "@/content/ui";
import { Clock } from "./Clock";
import { Rail } from "./Rail";
import { TopBar } from "./TopBar";

type Props = {
  children: ReactNode;
  /** Waypoint id shown as active in nav and rail. */
  active?: string;
  /** Bottom-right context hint. Pass only hints for features that exist. */
  hint?: string;
  /** Extra bottom-left HUD items (e.g. sound toggle once audio exists). */
  hudLeft?: ReactNode;
};

export function Frame({ children, active = "origin", hint = ui.hints.scroll, hudLeft }: Props) {
  const current = waypoints.find((w) => w.id === active) ?? waypoints[0];

  return (
    <>
      <a
        href="#content"
        className="type-label bg-text text-bg fixed top-2 left-2 z-[70] -translate-y-20 px-3 py-2 focus:translate-y-0"
      >
        {ui.skipToContent}
      </a>

      <div className="border-line-strong pointer-events-none fixed inset-(--frame-inset) z-40 rounded-(--frame-radius) border">
        <div className="glass pointer-events-auto absolute inset-x-0 top-0 rounded-t-(--frame-radius)">
          <TopBar active={active} />
        </div>
        <Rail index={current.index} total={waypoints.length} />

        {/* Bottom HUD: clock and base left, context hint right; the rail index moves here on mobile. */}
        <footer className="type-label text-text-muted border-line glass pointer-events-auto absolute inset-x-0 bottom-0 flex h-11 items-center justify-between rounded-b-(--frame-radius) border-t px-4 lg:left-(--rail-w) lg:h-12 lg:rounded-bl-none lg:px-6">
          <div className="flex items-center gap-5">
            {hudLeft}
            <Clock />
            <span className="hidden sm:inline">{profile.base}</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="lg:hidden">
              {String(current.index).padStart(3, "0")} / {String(waypoints.length).padStart(3, "0")}
            </span>
            <span className="hidden lg:inline">{hint}</span>
          </div>
        </footer>
      </div>

      <main
        id="content"
        className="relative px-[calc(var(--frame-inset)+20px)] pt-[calc(var(--frame-inset)+var(--topbar-h)+24px)] pb-[calc(var(--frame-inset)+72px)] lg:pr-[calc(var(--frame-inset)+40px)] lg:pl-[calc(var(--frame-inset)+var(--rail-w)+40px)]"
      >
        {children}
      </main>
      <div className="grain" aria-hidden="true" />
    </>
  );
}
