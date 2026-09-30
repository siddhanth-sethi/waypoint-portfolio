// odometer — turns server-rendered numbers ([data-odometer]) into rolling digit columns the first time
// they are seen (brief §7.4G): per-digit stagger, slight overshoot. The final number stays readable
// for screen readers via aria-label.

const DIGITS = "0123456789";

function build(el: HTMLElement, value: string) {
  el.setAttribute("aria-label", value);
  el.setAttribute("role", "img");
  el.textContent = "";
  let k = 0;
  const cols: [HTMLElement, number][] = [];
  for (const ch of value) {
    const cell = document.createElement("span");
    cell.setAttribute("aria-hidden", "true");
    if (!DIGITS.includes(ch)) {
      cell.textContent = ch;
      el.append(cell);
      continue;
    }
    cell.style.cssText =
      "position:relative;display:inline-block;height:1em;overflow:hidden;line-height:1";
    const ghost = document.createElement("span");
    ghost.style.visibility = "hidden";
    ghost.textContent = ch;
    const col = document.createElement("span");
    col.style.cssText = `position:absolute;inset:0 0 auto 0;display:flex;flex-direction:column;transform:translateY(0);transition:transform 1.1s cubic-bezier(0.34,1.25,0.64,1) ${k++ * 0.06}s`;
    for (const n of DIGITS) {
      const d = document.createElement("span");
      d.style.cssText = "display:block;height:1em;line-height:1";
      d.textContent = n;
      col.append(d);
    }
    cell.append(ghost, col);
    el.append(cell);
    cols.push([col, Number(ch)]);
  }
  return cols;
}

function roll(el: HTMLElement) {
  const cols = build(el, el.dataset.odometer!);
  requestAnimationFrame(() =>
    requestAnimationFrame(() =>
      cols.forEach(([col, d]) => (col.style.transform = `translateY(${-d * 10}%)`)),
    ),
  );
}

export function startOdometers(reduced: boolean): () => void {
  if (reduced) return () => {};
  const els = Array.from(document.querySelectorAll<HTMLElement>("[data-odometer]"));
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io.unobserve(e.target);
        roll(e.target as HTMLElement);
      }
    },
    { rootMargin: "0px 0px -10% 0px" },
  );
  els.forEach((el) => io.observe(el));
  const replay = () => els.forEach(roll);
  window.addEventListener("waypoint:odometer-replay", replay);
  return () => {
    io.disconnect();
    window.removeEventListener("waypoint:odometer-replay", replay);
    els.forEach((el) => {
      el.textContent = el.dataset.odometer ?? "";
      el.removeAttribute("role");
      el.removeAttribute("aria-label");
    });
  };
}
