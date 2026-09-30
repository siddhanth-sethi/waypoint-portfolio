// Odometer — mechanical counter (brief §7.4G). Server-rendered as the plain number; the lazy motion layer
// swaps in rolling digit columns when it scrolls into view (components/experience/odometer.ts, D-033).
export function Odometer({ value, className = "" }: { value: string; className?: string }) {
  return (
    <span data-odometer={value} className={`inline-flex tabular-nums ${className}`}>
      {value}
    </span>
  );
}
