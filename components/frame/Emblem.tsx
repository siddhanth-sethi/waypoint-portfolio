// Emblem — the WAYPOINT sigil: an original survey-marker (diamond, ticks, core). Sits at the rail's centre.
export function Emblem({
  className = "",
  ...rest
}: { className?: string } & React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...rest}
      viewBox="0 0 40 40"
      className={className}
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
    >
      <path d="M20 9 31 20 20 31 9 20Z" strokeWidth="1.5" />
      <path d="M20 1v7M20 32v7M1 20h7M32 20h7" strokeWidth="1.5" />
      <path d="M20 15.5 24.5 20 20 24.5 15.5 20Z" fill="currentColor" stroke="none" />
      <path d="M13 5.5v2M27 5.5v2M13 32.5v2M27 32.5v2" strokeWidth="1" strokeOpacity=".5" />
    </svg>
  );
}

// Monogram — "SS" set in the display face inside a chamfered cell.
export function Monogram({ text }: { text: string }) {
  return (
    <span className="font-display text-[15px] leading-none font-extrabold tracking-[-0.02em]">
      {text}
    </span>
  );
}
