// path — maps page scroll onto the camera spline (brief §8.2). Each waypoint has an anchor: the scroll
// position at which the camera sits exactly at that waypoint. Between anchors the camera moves along the
// spline with an ease-in-out, so it lingers at each place and travels between them.

const smooth = (x: number) => x * x * (3 - 2 * x);

/** Spline parameter in [0, anchors.length − 1] for a scroll position. Anchors must be ascending. */
export function progressAt(scroll: number, anchors: readonly number[]): number {
  const n = anchors.length;
  if (n < 2 || scroll <= anchors[0]) return 0;
  if (scroll >= anchors[n - 1]) return n - 1;
  let i = 0;
  while (scroll >= anchors[i + 1]) i++;
  const span = anchors[i + 1] - anchors[i];
  return i + (span > 0 ? smooth((scroll - anchors[i]) / span) : 0);
}

/** Linear blend of per-waypoint values at spline parameter `u`. */
export function valueAt(u: number, values: readonly number[]): number {
  const i = Math.max(0, Math.min(values.length - 1, Math.floor(u)));
  const j = Math.min(values.length - 1, i + 1);
  return values[i] + (values[j] - values[i]) * (u - i);
}
