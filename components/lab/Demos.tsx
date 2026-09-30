// Demos — interactive lab specimens (replay buttons for motion primitives). Lab-only.
"use client";

import { useState } from "react";
import { ChamferButton } from "@/components/hud/ChamferButton";
import { DisplayHeading } from "@/components/hud/DisplayHeading";
import { Odometer } from "@/components/hud/Odometer";
import { ScrambleText } from "@/components/hud/ScrambleText";
import { useUi } from "@/lib/store";

export function ScrambleDemo({ items }: { items: readonly string[] }) {
  const [n, setN] = useState(0);
  return (
    <div className="flex flex-col items-start gap-4">
      <ul className="space-y-2">
        {items.map((t) => (
          <li key={t}>
            <ScrambleText text={t} replay={n} className="type-label text-text" />
          </li>
        ))}
      </ul>
      <ChamferButton
        label="Replay"
        variant="secondary"
        size="sm"
        onClick={() => setN((x) => x + 1)}
      />
    </div>
  );
}

export function OdometerDemo({ values }: { values: readonly { value: string; label: string }[] }) {
  return (
    <div className="flex flex-col items-start gap-6">
      <dl className="flex flex-wrap gap-10">
        {values.map((v) => (
          <div key={v.label}>
            <dd className="font-display text-5xl leading-none font-bold tracking-tight">
              <Odometer value={v.value} />
            </dd>
            <dt className="type-label text-text-muted mt-3">{v.label}</dt>
          </div>
        ))}
      </dl>
      <ChamferButton
        label="Replay"
        variant="secondary"
        size="sm"
        onClick={() => window.dispatchEvent(new Event("waypoint:odometer-replay"))}
      />
    </div>
  );
}

export function HollowDemo({ text, hollow }: { text: string; hollow: number }) {
  const [filled, setFilled] = useState(false);
  return (
    <div className="flex flex-col items-start gap-6">
      <DisplayHeading text={text} hollow={hollow} filled={filled} size="l" as="p" />
      <ChamferButton
        label={filled ? "Mark unscanned" : "Mark scanned"}
        variant="secondary"
        size="sm"
        onClick={() => setFilled((f) => !f)}
      />
    </div>
  );
}

export function ToastDemo() {
  const push = useUi((s) => s.pushToast);
  return (
    <div className="flex flex-wrap gap-3">
      <ChamferButton
        label="Achievement toast"
        variant="secondary"
        onClick={() =>
          push({
            kind: "achievement",
            title: "Curious Mind",
            description: "Used Scan Mode for the first time.",
          })
        }
      />
      <ChamferButton
        label="Utility toast"
        variant="secondary"
        onClick={() => push({ kind: "info", title: "Copied to clipboard" })}
      />
    </div>
  );
}
