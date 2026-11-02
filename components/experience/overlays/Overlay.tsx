// Overlay — shared glass dialog shell for Map, Settings and the command palette: modal semantics, focus
// moved in and trapped, focus returned on close, Esc and backdrop close, scroll paused (Lenis).
"use client";

import * as m from "motion/react-m";
import { useEffect, useRef, type ReactNode } from "react";
import { overlays } from "@/content/overlays";
import { easeArr } from "@/lib/motion";

type Props = {
  title: string;
  onClose: () => void;
  children: ReactNode;
  /** Wide = full-screen map; narrow = panel. */
  size?: "full" | "panel" | "palette";
  labelledBy?: string;
};

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

export function Overlay({ title, onClose, children, size = "panel", labelledBy }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const el = ref.current!;
    (
      el.querySelector<HTMLElement>("[data-autofocus]") ?? el.querySelector<HTMLElement>(FOCUSABLE)
    )?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const f = Array.from(el.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (x) => x.offsetParent !== null,
      );
      if (!f.length) return;
      const [first, last] = [f[0], f[f.length - 1]];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    el.addEventListener("keydown", onKey);
    return () => {
      el.removeEventListener("keydown", onKey);
      // Return focus to the opener, unless an action (a section jump) already moved it elsewhere.
      const now = document.activeElement;
      if (!now || now === document.body || el.contains(now)) opener?.focus?.();
    };
  }, []);

  const box =
    size === "full"
      ? "inset-(--frame-inset)"
      : size === "palette"
        ? "left-1/2 top-[14vh] w-[min(40rem,calc(100vw-2rem))] -translate-x-1/2"
        : "right-(--frame-inset) top-[calc(var(--frame-inset)+var(--topbar-h)+8px)] w-[min(30rem,calc(100vw-2rem))] max-h-[calc(100dvh-2*var(--frame-inset)-var(--topbar-h)-24px)] overflow-y-auto";

  return (
    <m.div
      className="fixed inset-0 z-[80]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25, ease: easeArr.out }}
    >
      <div
        className="absolute inset-0 bg-[color-mix(in_oklab,var(--bg)_55%,transparent)]"
        onClick={onClose}
        aria-hidden="true"
      />
      <m.div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={labelledBy ? undefined : title}
        aria-labelledby={labelledBy}
        className={`chamfer absolute! [--cut:16px] ${box}`}
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 8, scale: 0.99 }}
        transition={{ duration: 0.35, ease: easeArr.out }}
      >
        <span aria-hidden="true" className="chamfer-bg glass overlay-glass" />
        {children}
      </m.div>
    </m.div>
  );
}

export function OverlayHead({
  id,
  label,
  onClose,
  children,
}: {
  id: string;
  label: string;
  onClose: () => void;
  children?: ReactNode;
}) {
  return (
    <div className="border-line flex items-center justify-between gap-4 border-b px-5 py-3">
      <h2 id={id} className="type-label text-text flex items-center gap-2 whitespace-nowrap">
        <span aria-hidden="true" className="bg-text inline-block size-[5px]" />
        {label}
      </h2>
      <div className="type-label text-text-muted flex items-center gap-4 whitespace-nowrap">
        {children}
        <button type="button" onClick={onClose} className="hover:text-text min-h-11 cursor-pointer">
          [ {overlays.close}
          <span className="hidden lg:inline"> · {overlays.closeKey}</span> ]
        </button>
      </div>
    </div>
  );
}
