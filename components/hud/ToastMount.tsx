// ToastMount — mounts the toast viewport (and its animation code) only once a toast exists.
"use client";

import dynamic from "next/dynamic";
import { useUi } from "@/lib/store";

const ToastViewport = dynamic(() => import("./Toast").then((mod) => mod.ToastViewport), {
  ssr: false,
});

export function ToastMount() {
  const hasToast = useUi((s) => s.toasts.length > 0);
  return (
    <div role="status" aria-live="polite">
      {hasToast && <ToastViewport />}
    </div>
  );
}
