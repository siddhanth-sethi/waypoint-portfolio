// bus — lets always-present controls (top-bar buttons) reach the lazy motion layer. A request is kept
// until the experience mounts and claims it, and asking also makes the experience load immediately.
// The key press that triggers loading is kept too, so the very first "M" or "⌘K" is not lost.

export type Overlay = "map" | "settings" | "palette";
export type PendingKey = { key: string; meta: boolean; target: EventTarget | null };

let pending: Overlay | null = null;
let pendingKey: PendingKey | null = null;

export function requestOverlay(o: Overlay) {
  pending = o;
  window.dispatchEvent(new CustomEvent("waypoint:open", { detail: o }));
}

export function claimPending(): Overlay | null {
  const p = pending;
  pending = null;
  return p;
}

export function rememberKey(e: KeyboardEvent) {
  pendingKey = { key: e.key, meta: e.metaKey || e.ctrlKey, target: e.target };
  // ⌘K would otherwise open the browser's search bar before the palette exists.
  if (pendingKey.meta && e.key.toLowerCase() === "k") e.preventDefault();
}

export function claimKey(): PendingKey | null {
  const k = pendingKey;
  pendingKey = null;
  return k;
}
