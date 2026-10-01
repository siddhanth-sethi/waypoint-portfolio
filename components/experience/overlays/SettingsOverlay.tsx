// SettingsOverlay — inspired by a game's pause-menu options screen: a glass panel with chamfered tabs
// (brief §9.6). Every choice persists to localStorage and is applied before first paint on the next visit
// (lib/prepaint.ts). Graphics and Sound join in the phases that build the world and the audio (D-037).
"use client";

import Link from "next/link";
import {
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { AchievementSigil } from "@/components/hud/Sigils";
import { achievements } from "@/content/achievements";
import { overlays } from "@/content/overlays";
import { prefersReducedMotion } from "@/lib/hooks";
import {
  readGraphics,
  readHud,
  readMotionPref,
  setGraphics,
  setHud,
  setMotionPref,
  type GraphicsChoice,
  type MotionPref,
} from "@/lib/prefs";
import { resetProgress, useProgress } from "@/lib/progress";
import { actions } from "@/lib/store";
import { setThemeMode, useThemeMode, type ThemeMode } from "@/lib/theme";
import type { WaypointNav } from "../types";
import { Overlay, OverlayHead } from "./Overlay";

const t = overlays.settings;
const TABS = ["display", "motion", "progress"] as const;
type Tab = (typeof TABS)[number];

function subscribeMotion(cb: () => void) {
  window.addEventListener("waypoint:motion", cb);
  return () => window.removeEventListener("waypoint:motion", cb);
}

export function SettingsOverlay({
  waypoints,
  onClose,
}: {
  waypoints: WaypointNav[];
  onClose: () => void;
}) {
  const [tab, setTab] = useState<Tab>("display");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const base = useId();

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const i = TABS.indexOf(tab);
    const next =
      e.key === "ArrowRight"
        ? (i + 1) % TABS.length
        : e.key === "ArrowLeft"
          ? (i - 1 + TABS.length) % TABS.length
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? TABS.length - 1
              : -1;
    if (next < 0) return;
    e.preventDefault();
    setTab(TABS[next]);
    tabRefs.current[next]?.focus();
  };

  return (
    <Overlay title={t.title} onClose={onClose} labelledBy="settings-title">
      <OverlayHead id="settings-title" label={t.title} onClose={onClose} />
      <div role="tablist" aria-label={t.title} className="flex gap-2 px-5 pt-5">
        {TABS.map((id, i) => {
          const on = tab === id;
          return (
            <button
              key={id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              id={`${base}-tab-${id}`}
              type="button"
              role="tab"
              aria-selected={on}
              aria-controls={`${base}-panel-${id}`}
              tabIndex={on ? 0 : -1}
              data-autofocus={on ? "" : undefined}
              onClick={() => setTab(id)}
              onKeyDown={onTabKey}
              className={`chamfer type-label min-h-11 flex-1 cursor-pointer px-3 [--cut:10px] ${
                on ? "text-bg [--chamfer-border:var(--text)]" : "text-text-muted hover:text-text"
              }`}
            >
              <span aria-hidden="true" className={`chamfer-bg ${on ? "bg-text" : ""}`} />
              {t.tabs[id]}
            </button>
          );
        })}
      </div>
      <div
        role="tabpanel"
        id={`${base}-panel-${tab}`}
        aria-labelledby={`${base}-tab-${tab}`}
        className="space-y-8 px-5 pt-6 pb-6"
      >
        {tab === "display" && <DisplayPanel />}
        {tab === "motion" && <MotionPanel />}
        {tab === "progress" && <ProgressPanel waypoints={waypoints} />}
      </div>
    </Overlay>
  );
}

function Row({ legend, note, children }: { legend: string; note?: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="type-label text-text mb-3">{legend}</legend>
      {children}
      {note && <p className="text-text-muted mt-2 text-sm leading-snug">{note}</p>}
    </fieldset>
  );
}

function Segmented<T extends string>({
  name,
  value,
  options,
  onChange,
  cols,
}: {
  name: string;
  value: T | null;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  cols?: 3;
}) {
  return (
    <div className={cols ? "grid grid-cols-3 gap-2" : "flex gap-2"}>
      {options.map((o) => (
        <label
          key={o.value}
          className="seg chamfer type-label min-h-11 flex-1 cursor-pointer content-center px-3 text-center [--cut:8px]"
        >
          <span aria-hidden="true" className="chamfer-bg" />
          <input
            type="radio"
            name={name}
            value={o.value}
            checked={value === o.value}
            onChange={() => onChange(o.value)}
            className="sr-only"
          />
          {o.label}
        </label>
      ))}
    </div>
  );
}

function subscribeGraphics(cb: () => void) {
  addEventListener("waypoint:graphics", cb);
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-world", "data-tier"],
  });
  return () => {
    removeEventListener("waypoint:graphics", cb);
    mo.disconnect();
  };
}

/** What the world is actually doing right now: "Running · High", "Loading", "Still images". */
function worldStatus(): string {
  const g = t.graphics;
  const { world, tier } = document.documentElement.dataset;
  if (world === "off") return g.stills;
  if (world === "live" && tier && tier in g.options)
    return `${g.active} · ${g.options[tier as GraphicsChoice]}`;
  return g.loading;
}

function DisplayPanel() {
  const mode = useThemeMode();
  const [hud, setHudState] = useState(readHud);
  const graphics = useSyncExternalStore(
    subscribeGraphics,
    readGraphics,
    () => "auto" as GraphicsChoice,
  );
  const status = useSyncExternalStore(subscribeGraphics, worldStatus, () => "");
  const home = typeof location !== "undefined" && location.pathname === "/";
  return (
    <>
      {home && (
        <Row legend={t.graphics.legend} note={t.graphics.note}>
          <Segmented<GraphicsChoice>
            name="graphics"
            value={graphics}
            onChange={setGraphics}
            cols={3}
            options={(Object.keys(t.graphics.options) as GraphicsChoice[]).map((value) => ({
              value,
              label: t.graphics.options[value],
            }))}
          />
          <p className="type-label text-text-muted mt-3" aria-live="polite">
            {status}
          </p>
        </Row>
      )}
      <Row legend={t.theme.legend} note={t.theme.note}>
        <Segmented<ThemeMode>
          name="theme"
          value={mode}
          onChange={setThemeMode}
          options={[
            { value: "night", label: t.theme.night },
            { value: "day", label: t.theme.day },
            { value: "realtime", label: t.theme.realtime },
          ]}
        />
      </Row>
      <Row legend={t.hud.legend} note={t.hud.note}>
        <div className="flex items-center gap-4">
          <input
            type="range"
            min={40}
            max={100}
            step={5}
            value={Math.round(hud * 100)}
            aria-label={t.hud.legend}
            aria-valuetext={`${Math.round(hud * 100)}%`}
            onChange={(e) => {
              const v = Number(e.target.value) / 100;
              setHudState(v);
              setHud(v);
            }}
            className="hud-range min-h-11 flex-1 cursor-pointer"
          />
          <output className="type-label text-text w-10 text-right tabular-nums">
            {Math.round(hud * 100)}%
          </output>
        </div>
      </Row>
      <Row legend={t.recruiter.legend} note={t.recruiter.note}>
        <Link
          href="/?mode=recruiter"
          className="chamfer type-label text-text hover:text-bg group inline-flex min-h-11 items-center gap-3 px-4 [--cut:10px] hover:[--chamfer-border:var(--text)]"
        >
          <span aria-hidden="true" className="chamfer-bg" />
          <span aria-hidden="true" className="chamfer-sweep bg-text" />
          {t.recruiter.action} <span aria-hidden="true">↗</span>
        </Link>
      </Row>
    </>
  );
}

function MotionPanel() {
  const pref = useSyncExternalStore(subscribeMotion, readMotionPref, () => null);
  const effective: MotionPref = useSyncExternalStore(
    subscribeMotion,
    () => (prefersReducedMotion() ? "reduced" : "full"),
    () => "full",
  );
  return (
    <Row legend={t.motion.legend} note={pref ? t.motion.saved : t.motion.system}>
      <Segmented<MotionPref>
        name="motion"
        value={effective}
        onChange={setMotionPref}
        options={[
          { value: "full", label: t.motion.full },
          { value: "reduced", label: t.motion.reduced },
        ]}
      />
    </Row>
  );
}

function ProgressPanel({ waypoints }: { waypoints: WaypointNav[] }) {
  const { visited, unlocked } = useProgress();
  const [confirming, setConfirming] = useState(false);
  const list = achievements.filter((a) => a.available);
  const got = list.filter((a) => unlocked[a.id]).length;
  const explored = waypoints.filter((w) => visited.includes(w.id)).length;

  return (
    <>
      <dl className="border-line type-label grid grid-cols-2 border">
        <div className="border-line border-r p-4">
          <dt className="text-text-muted">{t.explored}</dt>
          <dd className="text-text mt-2 text-lg tabular-nums">
            {explored}/{waypoints.length}
          </dd>
        </div>
        <div className="p-4">
          <dt className="text-text-muted">{t.achievements.legend}</dt>
          <dd className="text-text mt-2 text-lg tabular-nums">
            {got}/{list.length}
          </dd>
        </div>
      </dl>

      <section aria-labelledby="ach-title">
        <h3 id="ach-title" className="type-label text-text mb-3">
          {t.achievements.legend}
        </h3>
        <ul className="border-line divide-line divide-y border-y">
          {list.map((a) => {
            const on = !!unlocked[a.id];
            return (
              <li key={a.id} className="flex items-start gap-3 py-3">
                <AchievementSigil
                  aria-hidden="true"
                  className={`mt-0.5 size-5 shrink-0 ${on ? "text-gold" : "text-text-muted opacity-40"}`}
                />
                <div className="min-w-0 flex-1">
                  <p className={`type-label ${on ? "text-text" : "text-text-muted"}`}>{a.title}</p>
                  <p className="text-text-muted mt-0.5 text-sm leading-snug">{a.description}</p>
                </div>
                <span className="type-label text-text-muted shrink-0">
                  {on ? t.achievements.unlocked : t.achievements.locked}
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <div>
        <button
          type="button"
          onClick={() => {
            if (!confirming) return setConfirming(true);
            resetProgress();
            setConfirming(false);
            actions.pushToast({ kind: "info", title: t.reset.done });
          }}
          onBlur={() => setConfirming(false)}
          className={`chamfer type-label inline-flex min-h-11 cursor-pointer items-center gap-2 px-4 [--cut:10px] ${
            confirming
              ? "text-accent-2 [--chamfer-border:var(--accent-2)]"
              : "text-text-muted hover:text-text"
          }`}
        >
          <span aria-hidden="true" className="chamfer-bg" />
          <span aria-hidden="true">{confirming ? "◆" : "↺"}</span>
          {confirming ? t.reset.confirm : t.reset.action}
        </button>
        <p className="text-text-muted mt-2 text-sm leading-snug">{t.reset.note}</p>
      </div>
    </>
  );
}
