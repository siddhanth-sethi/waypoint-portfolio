// WorldMount — decides whether the world runs, and at what tier (brief §8.4, §8.5). Home page only. Off with
// reduced motion, the Off setting, no WebGL, or when the watchdog has stepped all the way down; the page
// then shows the biome posters. Auto asks detect-gpu (benchmarks self-hosted) for a starting tier, capped
// by any step-down earlier this session. Everything heavy is imported only after that decision.
"use client";

import { lazy, Suspense, useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { readGraphics, type GraphicsChoice } from "@/lib/prefs";
import { autoTier, cheaper, lower, type LiveTier, type Tier } from "@/lib/world/quality";

const WorldCanvas = lazy(() => import("./WorldCanvas"));
const CAP = "waypoint:tier-cap";

function subscribeGraphics(cb: () => void) {
  addEventListener("waypoint:graphics", cb);
  return () => removeEventListener("waypoint:graphics", cb);
}

function webgl() {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
}

function readCap(): Tier | null {
  try {
    return (sessionStorage.getItem(CAP) as Tier | null) ?? null;
  } catch {
    return null;
  }
}

async function resolve(pref: GraphicsChoice): Promise<Tier> {
  if (pref === "off" || !webgl()) return "off";
  if (pref !== "auto") return pref;
  let tier: Tier = "medium";
  try {
    const { getGPUTier } = await import("detect-gpu");
    tier = autoTier(await getGPUTier({ benchmarksURL: "/benchmarks" }));
  } catch {}
  const cap = readCap();
  return cap ? cheaper(tier, cap) : tier;
}

export function WorldMount({ ids, reduced }: { ids: string[]; reduced: boolean }) {
  const pref = useSyncExternalStore(
    subscribeGraphics,
    readGraphics,
    () => "auto" as GraphicsChoice,
  );
  // The resolved tier is stored with the preference it was resolved for, so a changed preference reads as
  // "resolving" (null) without a synchronous reset inside an effect.
  const [resolved, setResolved] = useState<{ pref: GraphicsChoice; tier: Tier } | null>(null);
  const tier: Tier | null = reduced ? "off" : resolved?.pref === pref ? resolved.tier : null;
  const setTier = useCallback(
    (fn: (t: Tier | null) => Tier) =>
      setResolved((r) => ({ pref, tier: fn(r?.pref === pref ? r.tier : null) })),
    [pref],
  );
  const root = typeof document === "undefined" ? null : document.documentElement;

  useEffect(() => {
    let live = true;
    if (reduced) return;
    resolve(pref).then((tier) => live && setResolved({ pref, tier }));
    return () => {
      live = false;
    };
  }, [pref, reduced]);

  useEffect(() => {
    if (!root || tier === null) return;
    root.dataset.tier = tier;
    if (tier === "off") root.dataset.world = "off";
    else if (root.dataset.world !== "live") root.dataset.world = "loading";
  }, [root, tier]);

  useEffect(
    () => () => {
      if (root) root.dataset.world = "off";
    },
    [root],
  );

  const onReady = useCallback(() => {
    if (root) root.dataset.world = "live";
  }, [root]);
  const onSlow = useCallback(() => {
    setTier((t) => {
      const next = lower(t ?? "low");
      try {
        sessionStorage.setItem(CAP, next);
      } catch {}
      return next;
    });
  }, [setTier]);
  const onLost = useCallback(() => setTier(() => "off"), [setTier]);

  if (!tier || tier === "off") return null;
  return (
    <Suspense fallback={null}>
      <WorldCanvas
        ids={ids}
        tier={tier as LiveTier}
        auto={pref === "auto"}
        onReady={onReady}
        onSlow={onSlow}
        onLost={onLost}
      />
    </Suspense>
  );
}
