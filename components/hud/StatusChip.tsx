// StatusChip — availability readout with a mint live dot (brief §10.01).
export function StatusChip({ text, className = "" }: { text: string; className?: string }) {
  return (
    <p className={`type-label text-text inline-flex items-center gap-3 ${className}`}>
      <span className="live-dot" aria-hidden="true" />
      {text}
    </p>
  );
}
