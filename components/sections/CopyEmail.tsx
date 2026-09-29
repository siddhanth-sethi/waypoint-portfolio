// CopyEmail — [ COPY ] with a "Copied to clipboard" toast (toasts load lazily on first use).
"use client";

import { ChamferButton } from "@/components/hud/ChamferButton";
import { IconCopy } from "@/components/hud/Icons";
import { useUi } from "@/lib/store";

export function CopyEmail({ email }: { email: string }) {
  const push = useUi((s) => s.pushToast);
  return (
    <ChamferButton
      label="Copy"
      variant="secondary"
      icon={<IconCopy width={13} height={13} />}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(email);
          push({ kind: "info", title: "Copied to clipboard", description: email });
        } catch {
          push({
            kind: "info",
            title: "Couldn't copy",
            description: `Select it instead: ${email}`,
          });
        }
      }}
    />
  );
}
