// PrintButton — "Save as PDF" through the browser's print dialog; the page's print CSS does the rest.
"use client";

export function PrintButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="type-label hover:text-accent min-h-11 cursor-pointer"
    >
      {label}
    </button>
  );
}
