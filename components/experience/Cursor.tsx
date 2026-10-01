// Cursor — inspired by IGLOO's bracketed selector: a 6px dot and a 28px ring that morphs into [ ] brackets
// over anything interactive and leans toward primary buttons (brief §9.8). Fine pointers only, never with
// reduced motion. Over readable text and inputs it steps aside so the system I-beam handles selection.
// One rAF loop that sleeps when the ring has settled.
"use client";

import { useEffect, useRef } from "react";

const INTERACTIVE =
  "a[href], button, label, summary, select, [role='tab'], [role='option'], input[type='range']";
const TEXT =
  "input:not([type='range']):not([type='radio']), textarea, [contenteditable], p, h1, h2, h3, li, dd, dt, td, th, blockquote";
const MAGNET = 40;

export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.cursor = "on";
    const d = dot.current!;
    const r = ring.current!;
    const p = { x: -100, y: -100 };
    const at = { x: -100, y: -100 };
    const target = { x: -100, y: -100 };
    let raf = 0;
    // Primary buttons currently on screen; only these are measured on pointer move.
    const magnets = new Set<Element>();
    const io = new IntersectionObserver((entries) =>
      entries.forEach((e) => (e.isIntersecting ? magnets.add(e.target) : magnets.delete(e.target))),
    );
    document.querySelectorAll("[data-magnet]").forEach((el) => io.observe(el));

    const frame = () => {
      at.x += (target.x - at.x) * 0.22;
      at.y += (target.y - at.y) * 0.22;
      r.style.transform = `translate3d(${at.x}px, ${at.y}px, 0)`;
      raf =
        Math.abs(target.x - at.x) + Math.abs(target.y - at.y) > 0.1
          ? requestAnimationFrame(frame)
          : 0;
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const aim = () => {
      target.x = p.x;
      target.y = p.y;
      for (const m of magnets) {
        const b = m.getBoundingClientRect();
        const dx = Math.max(b.left - p.x, 0, p.x - b.right);
        const dy = Math.max(b.top - p.y, 0, p.y - b.bottom);
        if (Math.hypot(dx, dy) > MAGNET) continue;
        // Lean 35% of the way toward the button's centre.
        target.x += (b.left + b.width / 2 - p.x) * 0.35;
        target.y += (b.top + b.height / 2 - p.y) * 0.35;
        return;
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      p.x = e.clientX;
      p.y = e.clientY;
      aim(); // reads layout first…
      d.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`; // …then writes
      wake();
    };
    const onOver = (e: PointerEvent) => {
      const el = e.target instanceof Element ? e.target : null;
      const hit = el?.closest<HTMLElement>(INTERACTIVE);
      const text = !hit && el?.closest(TEXT);
      // Over empty space the live world is what's under the pointer: show a crosshair.
      const world = document.documentElement.dataset.world === "live";
      const state = hit ? "bracket" : text ? "text" : world ? "world" : "idle";
      r.dataset.state = d.dataset.state = state;
    };
    const onLeave = () => (r.dataset.state = d.dataset.state = "hidden");
    const onDown = () => r.classList.add("is-down");
    const onUp = () => r.classList.remove("is-down");

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerover", onOver, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      delete root.dataset.cursor;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  return (
    <>
      <div ref={ring} className="cursor-ring" data-state="hidden" aria-hidden="true">
        <span className="cursor-ring-shape">
          <i />
          <i />
          <i />
          <i />
        </span>
      </div>
      <div ref={dot} className="cursor-dot" data-state="hidden" aria-hidden="true" />
    </>
  );
}
