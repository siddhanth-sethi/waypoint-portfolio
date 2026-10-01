// Frame — inspired by KPR's inset 1px viewport frame, with IGLOO's HUD pushed into the corners (brief §6.4).
import type { ReactNode } from "react";
import { profile } from "@/content/profile";
import { ui } from "@/content/ui";
import { missions, waypoints, writing } from "@/lib/content";
import { Clock } from "./Clock";
import { Rail } from "./Rail";
import { SectionIndex } from "./SectionIndex";
import { ThemeToggle } from "./ThemeToggle";
import { TopBar } from "./TopBar";
import { ExperienceMount } from "@/components/experience/ExperienceMount";

type Props = {
  children: ReactNode;
  /** Bottom-right context hint. Pass only hints for features that exist. */
  hint?: string;
  mode?: "full" | "recruiter";
  /** Section ids for the scroll-spy; defaults to every enabled waypoint. */
  spy?: readonly string[];
  /** Hide the section nav (e.g. on sub-pages). */
  nav?: boolean;
};

export function Frame({ children, hint, mode = "full", spy, nav = true }: Props) {
  const ids = spy ?? waypoints.map((w) => w.id);
  const experience = {
    waypoints: waypoints.map(({ id, label, title, index }) => ({ id, label, title, index })),
    email: profile.email,
    missions: missions.map(({ slug, codename, title }) => ({ slug, codename, title })),
    writing: writing.map((w) => ({ title: w.title, href: w.href })),
  };
  const navItems = nav
    ? waypoints.filter((w) => w.nav).map((w) => ({ id: w.id, label: w.label }))
    : [];

  return (
    <>
      <a
        href="#content"
        className="type-label bg-text text-bg fixed top-2 left-2 z-[70] -translate-y-20 px-3 py-2 focus:translate-y-0"
      >
        {ui.skipToContent}
      </a>

      <div className="pointer-events-none fixed inset-(--frame-inset) z-40">
        {/* The 1px frame is its own layer so it can stroke itself in without clipping the chrome. */}
        <div
          aria-hidden="true"
          className="frame-border border-line-strong absolute inset-0 rounded-(--frame-radius) border"
        />
        <div className="frame-chrome glass pointer-events-auto absolute inset-x-0 top-0 rounded-t-(--frame-radius)">
          <TopBar
            nav={navItems}
            spy={ids}
            initial={ids[0]}
            monogram={ui.monogram}
            mode={mode}
            labels={{ recruiter: ui.recruiterMode, explore: ui.exploreFull }}
          />
        </div>
        {mode === "full" && (
          <div className="frame-chrome hud-dim">
            <Rail spy={ids} />
          </div>
        )}

        {/* Bottom HUD: theme, clock and base left; context hint right; the rail index moves here on mobile. */}
        <footer
          className={`frame-chrome hud-dim type-label text-text-muted border-line glass pointer-events-auto absolute inset-x-0 bottom-0 flex h-11 items-center justify-between rounded-b-(--frame-radius) border-t pr-4 pl-2 lg:h-12 lg:pr-6 lg:pl-4 ${
            mode === "full" ? "lg:left-(--rail-w) lg:rounded-bl-none" : ""
          }`}
        >
          <div className="flex items-center gap-4">
            <ThemeToggle className="px-2" />
            <Clock />
            <span className="hidden sm:inline">{profile.base}</span>
          </div>
          <div className="flex items-center gap-4">
            {mode === "full" && <SectionIndex spy={ids} className="lg:hidden" />}
            {hint && <span className="hidden lg:inline">{hint}</span>}
            {/* Scan / Photo buttons are portalled here by the motion layer (components/experience/scan). */}
            {mode === "full" && (
              <div data-hud-slot="" className="hidden items-center gap-4 lg:flex" />
            )}
          </div>
        </footer>
      </div>

      <main
        id="content"
        className={`relative overflow-x-clip px-[calc(var(--frame-inset)+20px)] pt-[calc(var(--frame-inset)+var(--topbar-h)+24px)] pb-[calc(var(--frame-inset)+72px)] lg:pr-[calc(var(--frame-inset)+40px)] ${
          mode === "full"
            ? "lg:pl-[calc(var(--frame-inset)+var(--rail-w)+40px)]"
            : "lg:pl-[calc(var(--frame-inset)+40px)]"
        }`}
      >
        {children}
      </main>
      {mode === "full" && <div className="grain" aria-hidden="true" />}
      {mode === "full" && <ExperienceMount data={experience} />}
    </>
  );
}
