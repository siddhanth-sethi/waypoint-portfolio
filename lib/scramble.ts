// scramble — pure frame function for the decode effect (brief §7.4A). No DOM, so it is unit-testable.

export const SCRAMBLE_CHARS = "▓▒░/\\|_-+*<>[]{}#0123456789ABCDEF";

/**
 * Returns the string shown at `progress` (0→1). Characters resolve left to right;
 * the unresolved tail is noise. Spaces stay spaces so words keep their shape.
 */
export function scrambleFrame(
  target: string,
  progress: number,
  rand: () => number = Math.random,
): string {
  const p = Math.min(1, Math.max(0, progress));
  const resolved = Math.floor(p * target.length);
  let out = target.slice(0, resolved);
  for (let i = resolved; i < target.length; i++) {
    const ch = target[i];
    out += ch === " " ? " " : SCRAMBLE_CHARS[Math.floor(rand() * SCRAMBLE_CHARS.length)];
  }
  return out;
}

/** 400–600ms depending on length, per brief. */
export function scrambleDuration(text: string): number {
  return Math.min(600, Math.max(400, text.length * 28));
}
