// engine — Lenis driven by GSAP's ticker (one RAF loop, brief §7.1) plus every scroll choreography on the
// page (brief §7.4). Everything is set up from DOM markers that server components render, so the static
// page is complete without it. Returns a teardown; with reduced motion it only reveals final states.
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { scrambleDuration, scrambleFrame } from "@/lib/scramble";
import { startOdometers } from "./odometer";

gsap.registerPlugin(ScrollTrigger);

/** Extra offset for anchor travel. 0: Lenis already honours each section's own scroll-margin-top. */
export const TOP_OFFSET = 0;

export type Engine = { lenis: Lenis | null; destroy: () => void };

const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<T & Element>(sel)) as unknown as T[];

export function startEngine(reduced: boolean): Engine {
  const cleanups: (() => void)[] = [];
  let lenis: Lenis | null = null;

  if (!reduced) {
    lenis = new Lenis({ lerp: 0.1, autoRaf: false, anchors: { offset: TOP_OFFSET } });
    const raf = (t: number) => lenis!.raf(t * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    cleanups.push(() => {
      gsap.ticker.remove(raf);
      lenis?.destroy();
    });
  }

  const ctx = gsap.context(() => {
    const vh = window.innerHeight;
    const below = (el: Element) => el.getBoundingClientRect().top > vh * 0.92;

    // ── Entrances: 24–40px rise + fade, expo-out, 0.7s, 60ms stagger (brief §7.3) ──────────────
    const reveal = $$("main section[id]:not(#origin) > *, main [data-stagger] > *").filter(
      (el) => !el.matches("[data-stagger]") && below(el),
    );
    if (reveal.length) {
      gsap.set(reveal, reduced ? { autoAlpha: 0 } : { autoAlpha: 0, y: 32 });
      ScrollTrigger.batch(reveal, {
        start: "top 90%",
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            autoAlpha: 1,
            y: 0,
            duration: reduced ? 0.2 : 0.7,
            ease: "expo.out",
            stagger: reduced ? 0 : 0.06,
            overwrite: true,
          }),
      });
    }

    // ── Signature glyph: the hollow letter fills once the section has been read ────────────────
    for (const section of $$("main section[id]")) {
      const glyph = section.querySelector<HTMLElement>(".glyph-hollow");
      if (!glyph) continue;
      ScrollTrigger.create({
        trigger: section,
        start: "top 30%",
        once: true,
        onEnter: () => (glyph.dataset.filled = "true"),
      });
    }

    if (reduced) return;

    // ── B · Word-fill: 18% → 100% ink, scrubbed (brief §7.4B) ──────────────────────────────────
    for (const el of $$("[data-wordfill]")) {
      gsap.fromTo(
        $$("[data-word]", el),
        { opacity: 0.18 },
        {
          opacity: 1,
          ease: "none",
          stagger: 0.1,
          scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: true },
        },
      );
    }

    // ── F · Journey route draws on scroll; nodes pop as the line reaches them ──────────────────
    const route = document.querySelector<HTMLElement>("[data-route]");
    if (route) {
      gsap.fromTo(
        route,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          transformOrigin: "top center",
          scrollTrigger: {
            trigger: route.parentElement,
            start: "top 70%",
            end: "bottom 70%",
            scrub: true,
          },
        },
      );
      for (const node of $$("[data-node]")) {
        gsap.fromTo(
          node,
          { scale: 0 },
          {
            scale: 1,
            duration: 0.45,
            ease: "back.out(3)",
            scrollTrigger: { trigger: node, start: "top 70%", once: true },
          },
        );
      }
    }

    // ── Commissions: a dot travels the BRIEF → LAUNCH track ────────────────────────────────────
    const dot = document.querySelector<HTMLElement>("[data-process-dot]");
    if (dot?.parentElement && window.matchMedia("(min-width: 768px)").matches) {
      const track = dot.parentElement;
      gsap.fromTo(
        dot,
        { x: 0 },
        {
          x: () => track.clientWidth - dot.offsetWidth,
          ease: "none",
          scrollTrigger: {
            trigger: track,
            start: "top 85%",
            end: "bottom 40%",
            scrub: 1,
            invalidateOnRefresh: true,
          },
        },
      );
    }

    // ── E · Background wipe: the next atmosphere wipes up from the bottom, scrubbed ────────────
    for (const layer of $$("[data-wipe]")) {
      gsap.fromTo(
        layer,
        { clipPath: "inset(100% 0 0 0)" },
        {
          clipPath: "inset(0% 0 0 0)",
          ease: "none",
          scrollTrigger: {
            trigger: layer.parentElement,
            start: "top bottom",
            end: "top 25%",
            scrub: 1,
          },
        },
      );
    }

    // ── D · Card fan: stacked, then fanned out with a slight overshoot ─────────────────────────
    for (const list of $$("[data-fan]")) {
      const items = $$("[data-fan-item], :scope > li", list);
      if (!items.length || !below(list)) continue;
      const vertical = getComputedStyle(list).display !== "grid";
      const mid = (items.length - 1) / 2;
      gsap.set(items, {
        autoAlpha: 0,
        rotation: (i) => (i - mid) * (vertical ? 4 : 12),
        x: (i) => (vertical ? 0 : (mid - i) * 60),
        y: vertical ? 60 : 40,
        transformOrigin: "50% 100%",
      });
      ScrollTrigger.create({
        trigger: list,
        start: "top 80%",
        once: true,
        onEnter: () =>
          gsap.to(items, {
            autoAlpha: 1,
            rotation: 0,
            x: 0,
            y: 0,
            duration: 0.9,
            ease: "back.out(1.4)",
            stagger: 0.08,
          }),
      });
    }
  });
  cleanups.push(() => ctx.revert());

  // ── Rail emblem turns slightly with scroll velocity ──────────────────────────────────────────
  const emblem = document.querySelector<SVGElement>("[data-emblem]");
  if (emblem && lenis) {
    let angle = 0;
    const turn = gsap.quickTo(emblem, "rotation", { duration: 0.8, ease: "expo.out" });
    const onScroll = ({ velocity }: { velocity: number }) =>
      turn((angle += gsap.utils.clamp(-6, 6, velocity * 0.35)));
    lenis.on("scroll", onScroll);
  }

  // ── G · Odometers roll in when seen ──────────────────────────────────────────────────────────
  cleanups.push(startOdometers(reduced));

  // ── Missions index: hover selects (the static version selects on click), title decodes ──────
  const rows = $$(".mi-row");
  const onEnter = (e: Event) => {
    const input = (e.currentTarget as HTMLElement).querySelector("input");
    if (input && !input.checked) {
      input.checked = true;
      input.dispatchEvent(new Event("change", { bubbles: true }));
    }
  };
  const onChange = (e: Event) => {
    const row = (e.target as HTMLElement).closest(".mi-row");
    const name = row?.querySelector<HTMLElement>(".mi-name");
    if (name && !reduced) scrambleEl(name);
  };
  rows.forEach((r) => {
    r.addEventListener("mouseenter", onEnter);
    r.addEventListener("change", onChange);
  });
  cleanups.push(() =>
    rows.forEach((r) => {
      r.removeEventListener("mouseenter", onEnter);
      r.removeEventListener("change", onChange);
    }),
  );

  ScrollTrigger.refresh();
  return { lenis, destroy: () => cleanups.reverse().forEach((c) => c()) };
}

/** DOM-level scramble for text the motion layer owns (keeps the final string for screen readers). */
function scrambleEl(el: HTMLElement) {
  const text = el.dataset.text ?? el.textContent ?? "";
  el.dataset.text = text;
  el.setAttribute("aria-label", text);
  const start = performance.now();
  const d = scrambleDuration(text);
  const tick = (now: number) => {
    const p = (now - start) / d;
    el.textContent = p >= 1 ? text : scrambleFrame(text, p);
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
