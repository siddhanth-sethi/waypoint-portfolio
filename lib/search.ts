// search — ranking for the command palette (brief §9.2). Pure, so it is unit-tested.

/** Every query word must start a word in the label (or appear in it); earlier, tighter matches rank first. */
export function score(label: string, query: string): number {
  const q = query.trim().toLowerCase();
  if (!q) return 1;
  const l = label.toLowerCase();
  let total = 0;
  for (const word of q.split(/\s+/)) {
    const at = l.indexOf(word);
    if (at < 0) return 0;
    const wordStart = at === 0 || /[\s·/-]/.test(l[at - 1]);
    total += (wordStart ? 10 : 3) - Math.min(at, 40) / 10;
  }
  return total;
}
