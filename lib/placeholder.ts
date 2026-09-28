// placeholder — DECISIONS D-001: bracketed tokens in /content mean "missing" and must never render.

const TOKEN = /^\[[A-Z0-9_]+\]$/;

export function isPlaceholder(value: unknown): boolean {
  return typeof value === "string" && TOKEN.test(value.trim());
}

/** The value if it is real, otherwise undefined, so callers can hide the field. */
export function real<T>(value: T): T | undefined {
  return isPlaceholder(value) ? undefined : value;
}
