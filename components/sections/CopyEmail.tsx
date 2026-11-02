// CopyEmail — [ COPY ] that confirms in its own label ("Copied"), announced politely to screen readers.
"use client";

import { useEffect, useState } from "react";
import { ChamferButton } from "@/components/hud/ChamferButton";
import { IconCopy } from "@/components/hud/Icons";

type Labels = { label: string; done: string; failed: string };

export function CopyEmail({ email, labels }: { email: string; labels: Labels }) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  useEffect(() => {
    if (state === "idle") return;
    const id = setTimeout(() => setState("idle"), 2400);
    return () => clearTimeout(id);
  }, [state]);

  return (
    <>
      <ChamferButton
        label={state === "done" ? labels.done : labels.label}
        variant="secondary"
        icon={<IconCopy width={13} height={13} />}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(email);
            setState("done");
          } catch {
            setState("failed");
          }
        }}
      />
      <span role="status" aria-live="polite" className="type-label text-text-muted self-center">
        {state === "failed" ? (
          labels.failed
        ) : state === "done" ? (
          <span className="sr-only">{labels.done}</span>
        ) : null}
      </span>
    </>
  );
}
