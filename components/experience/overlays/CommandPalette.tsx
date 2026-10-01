// CommandPalette — inspired by Raycast / Linear's ⌘K, dressed in the HUD: one input that reaches every
// waypoint, mission case study, article and action (brief §9.2). ARIA combobox + listbox; arrow keys move,
// Enter runs, Esc closes.
"use client";

import { useRouter } from "next/navigation";
import { useId, useMemo, useState, type KeyboardEvent } from "react";
import { overlays } from "@/content/overlays";
import { score } from "@/lib/search";
import { setPhoto } from "@/lib/photo";
import { getScan, setScan } from "@/lib/scan";
import { actions } from "@/lib/store";
import { setThemeMode, useTheme } from "@/lib/theme";
import type { Overlay as OverlayId } from "@/lib/bus";
import type { ExperienceData } from "../types";
import { Overlay } from "./Overlay";

const t = overlays.palette;
const pad = (n: number) => String(n).padStart(3, "0");

type Group = keyof typeof t.groups;
type Item = {
  id: string;
  group: Group;
  label: string;
  hint?: string;
  keys?: string;
  run: () => void;
};

type Props = {
  data: ExperienceData;
  onClose: () => void;
  onTravel: (id: string) => void;
  onOpen: (o: OverlayId) => void;
};

export function CommandPalette({ data, onClose, onTravel, onOpen }: Props) {
  const router = useRouter();
  const [theme] = useTheme();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const base = useId();

  const items = useMemo<Item[]>(() => {
    const a = t.actions;
    const copy = async () => {
      onClose();
      try {
        await navigator.clipboard.writeText(data.email);
        actions.pushToast({ kind: "info", title: t.copied, description: data.email });
      } catch {
        actions.pushToast({ kind: "info", title: t.copyFailed, description: data.email });
      }
    };
    const go = (href: string) => {
      onClose();
      if (/^https?:/.test(href)) window.open(href, "_blank", "noopener,noreferrer");
      else router.push(href);
    };
    return [
      ...data.waypoints.map((w) => ({
        id: `w-${w.id}`,
        group: "waypoint" as const,
        label: `${t.goTo} ${w.label}`,
        hint: `${pad(w.index)} · ${w.title}`,
        run: () => onTravel(w.id),
      })),
      ...data.missions.map((m) => ({
        id: `m-${m.slug}`,
        group: "mission" as const,
        label: `${m.codename} ${t.caseStudy}`,
        hint: m.title,
        run: () => go(`/work/${m.slug}`),
      })),
      ...data.writing.map((w, i) => ({
        id: `a-${i}`,
        group: "writing" as const,
        label: w.title,
        run: () => go(w.href),
      })),
      { id: "x-map", group: "action", label: a.map, keys: "M", run: () => onOpen("map") },
      {
        id: "x-settings",
        group: "action",
        label: a.settings,
        keys: "Esc",
        run: () => onOpen("settings"),
      },
      {
        id: "x-theme",
        group: "action",
        label: theme === "day" ? a.night : a.day,
        run: () => {
          setThemeMode(theme === "day" ? "night" : "day");
          onClose();
        },
      },
      { id: "x-resume", group: "action", label: a.resume, run: () => go("/resume") },
      {
        id: "x-commission",
        group: "action",
        label: a.commission,
        run: () => onTravel("commissions"),
      },
      { id: "x-email", group: "action", label: a.copyEmail, hint: data.email, run: copy },
      { id: "x-recruiter", group: "action", label: a.recruiter, run: () => go("/?mode=recruiter") },
      {
        id: "x-scan",
        group: "action",
        label: a.scan,
        keys: "F",
        run: () => {
          onClose();
          setScan(!getScan().on);
        },
      },
      ...(document.documentElement.dataset.world === "live" && matchMedia("(pointer: fine)").matches
        ? [
            {
              id: "x-photo",
              group: "action" as const,
              label: a.photo,
              keys: "P",
              run: () => {
                onClose();
                setPhoto(true);
              },
            },
          ]
        : []),
    ];
  }, [data, theme, onClose, onTravel, onOpen, router]);

  const results = useMemo(
    () =>
      items
        .map((it, i) => ({ it, s: score(`${it.label} ${it.hint ?? ""}`, query), i }))
        .filter((r) => r.s > 0)
        .sort((x, y) => y.s - x.s || x.i - y.i)
        .map((r) => r.it),
    [items, query],
  );
  const current = Math.min(active, Math.max(0, results.length - 1));
  const optionId = (i: number) => `${base}-opt-${i}`;

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!results.length) return;
      const next = (current + (e.key === "ArrowDown" ? 1 : -1) + results.length) % results.length;
      setActive(next);
      document.getElementById(optionId(next))?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter") {
      e.preventDefault();
      results[current]?.run();
    }
  };

  return (
    <Overlay title={t.title} onClose={onClose} size="palette">
      <div className="border-line focus-within:border-accent-3 flex items-center gap-3 border-b px-5 transition-colors">
        <span aria-hidden="true" className="type-label text-accent">
          {">"}
        </span>
        <input
          data-autofocus=""
          role="combobox"
          aria-expanded="true"
          aria-controls={`${base}-list`}
          aria-activedescendant={results.length ? optionId(current) : undefined}
          aria-autocomplete="list"
          aria-label={t.title}
          autoComplete="off"
          spellCheck={false}
          placeholder={t.placeholder}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={onKey}
          className="placeholder:text-text-muted palette-input min-h-14 flex-1 bg-transparent text-base"
        />
        <kbd className="type-label text-text-muted hidden sm:inline">⌘K</kbd>
      </div>
      <ul
        id={`${base}-list`}
        role="listbox"
        aria-label={t.title}
        className="max-h-[min(24rem,50vh)] overflow-y-auto py-2"
      >
        {results.map((it, i) => {
          const on = i === current;
          return (
            <li
              key={it.id}
              id={optionId(i)}
              role="option"
              aria-selected={on}
              onMouseMove={() => active !== i && setActive(i)}
              onClick={() => it.run()}
              className={`relative mx-2 flex min-h-11 cursor-pointer items-center gap-4 px-3 py-2 ${on ? "bg-line" : ""}`}
            >
              {on && (
                <span
                  aria-hidden="true"
                  className="bg-accent absolute top-2 bottom-2 left-0 w-px"
                />
              )}
              <span className="type-label text-text-muted w-20 shrink-0">{t.groups[it.group]}</span>
              <span className="min-w-0 flex-1">
                <span className="text-text block truncate">{it.label}</span>
                {it.hint && (
                  <span className="text-text-muted block truncate text-sm">{it.hint}</span>
                )}
              </span>
              {it.keys && <kbd className="type-label text-text-muted shrink-0">{it.keys}</kbd>}
            </li>
          );
        })}
        {!results.length && (
          <li role="presentation" className="text-text-muted px-5 py-6 text-sm">
            {t.empty}
          </li>
        )}
      </ul>
      <p className="type-label text-text-muted border-line hidden border-t px-5 py-3 sm:block">
        {t.footer}
      </p>
    </Overlay>
  );
}
